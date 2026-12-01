"use client"

import type { ExpressionSpecification, StyleSpecification } from "maplibre-gl"
import { useEffect, useMemo, useState, type ReactNode } from "react"
import { toast } from "sonner"

import { Map, MapControls, MapGeoJSON, MapMarker, MarkerContent, MarkerPopup, MarkerTooltip, useMap } from "@/components/ui/map"
import { paintStyle } from "@/lib/map-palette"
import type { Barangay } from "@/lib/types"
import { cn } from "@/lib/utils"

export type BarangayFeature = {
  type: "Feature"
  properties: Barangay
  geometry: { type: "Polygon"; coordinates: number[][][] }
}

export type BarangayCollection = { type: "FeatureCollection"; features: BarangayFeature[] }

export type MapPoint = {
  id: string
  lat: number
  lon: number
  r?: number
  className?: string
  icon?: ReactNode
  /** Shown on hover. */
  label?: string
  onClick?: () => void
  /** Card opened by tapping the pin. */
  popup?: ReactNode
}

/** Brand colors per theme; MapLibre paint can't read CSS variables (globals.css). */
const NAVY = { light: "#0a47c2", dark: "#7aa5f5" }
/** Boundaries in the basemap's ground color, so they read as gaps between barangays. */
const GAP = { light: "#ffffff", dark: "#0b1524" }
/** Boundaries of unfilled barangays, which would vanish in the ground color. */
const EDGE = { light: "#8a9bb3", dark: "#3a4f6e" }

/** Fill for a barangay with nothing to show: no color, only its boundary. */
export const UNFILLED = "rgba(0, 0, 0, 0)"
/** Lighter in dark mode, where full-strength color glares against the dark ground. */
const FILL_OPACITY = { light: 0.85, dark: 0.7 }

/** Thin when the whole city shows, firmer at street level. */
const BOUNDARY_WIDTH: ExpressionSpecification = ["interpolate", ["linear"], ["zoom"], 11, 0.6, 14, 1.6, 17, 2.5]

const NO_FEATURES: GeoJSON.FeatureCollection = { type: "FeatureCollection", features: [] }

function bounds(features: BarangayFeature[]): [[number, number], [number, number]] {
  let [minX, minY, maxX, maxY] = [Infinity, Infinity, -Infinity, -Infinity]
  for (const f of features)
    for (const [x, y] of f.geometry.coordinates.flat()) {
      minX = Math.min(minX, x)
      maxX = Math.max(maxX, x)
      minY = Math.min(minY, y)
      maxY = Math.max(maxY, y)
    }
  return [
    [minX, minY],
    [maxX, maxY],
  ]
}

/**
 * How far past the city the map can pan, as a share of the city's width and height on
 * each side. Just enough for the whole city to fit on a wide map (up to about 16:9);
 * not enough to wander off to other towns.
 */
const PAN_MARGIN = { x: 0.45, y: 0.2 }

/** `b` grown by `margin` of its width and height on every side. */
function pad(
  [[minX, minY], [maxX, maxY]]: [[number, number], [number, number]],
  margin: { x: number; y: number },
): [[number, number], [number, number]] {
  const dx = (maxX - minX) * margin.x
  const dy = (maxY - minY) * margin.y
  return [
    [minX - dx, minY - dy],
    [maxX + dx, maxY + dy],
  ]
}

/* OpenFreeMap's Liberty: detailed roads, labels and 3D buildings. */
const LIBERTY = "https://tiles.openfreemap.org/styles/liberty"

/** Tilt that shows Liberty's 3D buildings when zoomed in, while the city still reads as a map. */
const PITCH = 40

let liberty: Promise<StyleSpecification> | undefined

/** Liberty's style JSON, fetched once per page load and shared by every map. */
function loadLiberty() {
  liberty ??= fetch(LIBERTY).then((r) => {
    if (!r.ok) throw new Error(`Liberty style: ${r.status}`)
    return r.json() as Promise<StyleSpecification>
  })
  liberty.catch(() => (liberty = undefined))
  return liberty
}

/**
 * Liberty recolored for both themes before MapLibre draws it, so the stock colors never flash.
 * Undefined while loading; null if it failed, so the map falls back to a blank base.
 */
function useBasemapStyles() {
  const [styles, setStyles] = useState<{ light: StyleSpecification; dark: StyleSpecification } | null>()
  useEffect(() => {
    let live = true
    loadLiberty().then(
      (style) => live && setStyles({ light: paintStyle(style, "light"), dark: paintStyle(style, "dark") }),
      () => live && setStyles(null),
    )
    return () => {
      live = false
    }
  }, [])
  return styles
}

/** First label layer of the basemap, so overlays draw under place names. */
function useLabelLayer() {
  const { map, isLoaded } = useMap()
  return isLoaded ? map?.getStyle().layers.find((l) => l.type === "symbol")?.id : undefined
}

/**
 * The basemap's first water layer. Priority colors go just under it, so they tint the land
 * like the park and residential areas do: coastline, rivers, roads, 3D buildings and labels
 * all draw on top, and the colors stop cleanly at the shore.
 */
function useLandLayer() {
  const { map, isLoaded } = useMap()
  const label = useLabelLayer()
  return isLoaded ? (map?.getStyle().layers.find((l) => /^water(way|$)/.test(l.id))?.id ?? label) : undefined
}

function Polygons({
  filled,
  outlines,
  selected,
  onHover,
  onSelect,
}: {
  filled: GeoJSON.FeatureCollection
  outlines: GeoJSON.FeatureCollection
  selected: GeoJSON.FeatureCollection
  onHover?: (psgc: string | null) => void
  onSelect?: (psgc: string) => void
}) {
  const beforeId = useLabelLayer()
  const landId = useLandLayer()
  const { resolvedTheme } = useMap()
  const theme = resolvedTheme === "dark" ? "dark" : "light"
  return (
    <>
      <MapGeoJSON
        id="barangays"
        data={filled}
        promoteId="psgc"
        fillPaint={{ "fill-color": ["get", "color"], "fill-opacity": FILL_OPACITY[theme] }}
        fillHoverPaint={{ "fill-opacity": 1 }}
        linePaint={false}
        interactive={!!(onHover || onSelect)}
        onHover={(e) => onHover?.(e ? String(e.feature.properties?.psgc) : null)}
        onClick={(e) => (onSelect ?? onHover)?.(String(e.feature.properties?.psgc))}
        beforeId={landId}
      />
      <MapGeoJSON
        id="boundaries"
        data={filled}
        fillPaint={false}
        linePaint={{
          "line-color": ["case", ["==", ["get", "color"], UNFILLED], EDGE[theme], GAP[theme]],
          "line-width": BOUNDARY_WIDTH,
          "line-opacity": 0.9,
        }}
        beforeId={beforeId}
      />
      <MapGeoJSON
        id="outlined"
        data={outlines}
        fillPaint={false}
        // Dashed, so a countdown never reads as the selected barangay.
        linePaint={{ "line-color": NAVY[theme], "line-width": 2.5, "line-dasharray": [2, 1.5] }}
        beforeId={beforeId}
      />
      {/* A halo in the ground color under the navy line keeps it clear on every fill. */}
      <MapGeoJSON
        id="selected-halo"
        data={selected}
        fillPaint={false}
        linePaint={{ "line-color": GAP[theme], "line-width": 6 }}
        beforeId={beforeId}
      />
      <MapGeoJSON
        id="selected"
        data={selected}
        fillPaint={false}
        linePaint={{ "line-color": NAVY[theme], "line-width": 3 }}
        beforeId={beforeId}
      />
    </>
  )
}

/** Waterways over the polygons; rivers drawn thicker than streams, canals and drains. */
function Lines({ data }: { data: GeoJSON.FeatureCollection }) {
  const beforeId = useLabelLayer()
  const { resolvedTheme } = useMap()
  return (
    <MapGeoJSON
      id="lines"
      data={data}
      fillPaint={false}
      linePaint={{
        "line-color": resolvedTheme === "dark" ? NAVY.dark : "#08286e",
        "line-width": ["match", ["get", "kind"], "river", 2.5, 1.25],
        "line-opacity": 0.9,
      }}
      beforeId={beforeId}
    />
  )
}

/**
 * Barangay polygons over OpenFreeMap's Liberty in LUNOP's colors, tilted so 3D buildings
 * show when zoomed in. Missing tiles leave a blank background; opened offline, or if the
 * style can't load, it skips the basemap so the polygons still draw.
 */
export function BarangayMap({
  features,
  fill,
  outlined,
  points = [],
  lines,
  selected,
  onHover,
  onSelect,
  className,
}: {
  features: BarangayFeature[]
  /** Hex or rgb color per barangay; MapLibre can't read CSS variables. */
  fill: (b: Barangay) => string
  outlined?: Set<string>
  points?: MapPoint[]
  /** Line features with a `kind` property, e.g. `waterways.geojson`. */
  lines?: GeoJSON.FeatureCollection
  /** psgc drawn with a heavy outline. */
  selected?: string | null
  onHover?: (psgc: string | null) => void
  /** Called on click; without it, a click hovers (for touch). */
  onSelect?: (psgc: string) => void
  className?: string
}) {
  const [offline] = useState(() => typeof navigator !== "undefined" && !navigator.onLine)
  const styles = useBasemapStyles()
  const base = offline || styles === null ? { blank: true } : styles ? { styles } : { blank: true, loading: true }
  const initialBounds = useMemo(() => bounds(features), [features])
  // Panning, zooming out and "find my location" all stay inside this box.
  const maxBounds = useMemo(() => pad(initialBounds, PAN_MARGIN), [initialBounds])
  const filled = useMemo(
    () => ({
      type: "FeatureCollection" as const,
      features: features.map((f) => ({ ...f, properties: { ...f.properties, color: fill(f.properties) } })),
    }),
    [features, fill],
  )
  const outlines = useMemo(
    () => ({ type: "FeatureCollection" as const, features: features.filter((f) => outlined?.has(f.properties.psgc)) }),
    [features, outlined],
  )
  const highlight = useMemo(
    () =>
      selected
        ? { type: "FeatureCollection" as const, features: features.filter((f) => f.properties.psgc === selected) }
        : NO_FEATURES,
    [features, selected],
  )

  return (
    <div className={cn("relative h-96 w-full overflow-hidden rounded-md border", className)}>
      <Map bounds={initialBounds} fitBoundsOptions={{ padding: 16 }} maxBounds={maxBounds} pitch={PITCH} maxPitch={70} {...base} cooperativeGestures>
        <Polygons filled={filled} outlines={outlines} selected={highlight} onHover={onHover} onSelect={onSelect} />
        {lines && <Lines data={lines} />}
        {points.map((p) => (
          <MapMarker key={p.id} longitude={p.lon} latitude={p.lat} onClick={p.onClick}>
            <MarkerContent>
              <span
                className={cn(
                  "flex items-center justify-center rounded-full border border-background bg-foreground",
                  p.className,
                )}
                style={{ width: (p.r ?? 6) * 2, height: (p.r ?? 6) * 2 }}
              >
                {p.icon}
              </span>
            </MarkerContent>
            {p.label && <MarkerTooltip>{p.label}</MarkerTooltip>}
            {p.popup && (
              <MarkerPopup closeButton offset={(p.r ?? 6) + 8} className="w-64 max-w-none">
                {p.popup}
              </MarkerPopup>
            )}
          </MapMarker>
        ))}
        <MapControls
          showZoom
          showCompass
          showLocate
          showFullscreen
          locateBounds={initialBounds}
          onLocateOutside={() => toast.info("Your location is outside Iloilo City.")}
        />
      </Map>
    </div>
  )
}
