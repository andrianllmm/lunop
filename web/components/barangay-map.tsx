"use client"

import type { StyleSpecification } from "maplibre-gl"
import { useEffect, useMemo, useState, type ReactNode } from "react"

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

/** Red for outlines; MapLibre paint can't read CSS variables. */
const OUTLINE = "#e5484d"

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

/** The flat building layer, so priority colors sit on the ground with 3D buildings above them. */
function useGroundLayer() {
  const { map, isLoaded } = useMap()
  const label = useLabelLayer()
  return isLoaded && map?.getLayer("building") ? "building" : label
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
  const groundId = useGroundLayer()
  const { resolvedTheme } = useMap()
  return (
    <>
      <MapGeoJSON
        id="barangays"
        data={filled}
        promoteId="psgc"
        fillPaint={{ "fill-color": ["get", "color"], "fill-opacity": 0.75 }}
        fillHoverPaint={{ "fill-opacity": 0.95 }}
        linePaint={{ "line-color": resolvedTheme === "dark" ? "#000000" : "#ffffff", "line-width": 0.5, "line-opacity": 0.6 }}
        interactive={!!(onHover || onSelect)}
        onHover={(e) => onHover?.(e ? String(e.feature.properties?.psgc) : null)}
        onClick={(e) => (onSelect ?? onHover)?.(String(e.feature.properties?.psgc))}
        beforeId={groundId}
      />
      <MapGeoJSON
        id="outlined"
        data={outlines}
        fillPaint={false}
        linePaint={{ "line-color": OUTLINE, "line-width": 2.5 }}
        beforeId={beforeId}
      />
      <MapGeoJSON
        id="selected"
        data={selected}
        fillPaint={false}
        linePaint={{ "line-color": resolvedTheme === "dark" ? "#ffffff" : "#000000", "line-width": 3 }}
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
        "line-color": resolvedTheme === "dark" ? "#9ecae1" : "#08306b",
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
      <Map bounds={initialBounds} fitBoundsOptions={{ padding: 16 }} pitch={PITCH} maxPitch={70} {...base} cooperativeGestures>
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
        <MapControls showZoom />
      </Map>
    </div>
  )
}
