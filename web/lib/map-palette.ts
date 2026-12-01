/**
 * LUNOP's colors for OpenFreeMap's Liberty basemap, per theme. Liberty's warm
 * yellows and oranges would compete with the priority oranges drawn on top, so
 * ground, roads and buildings use the app's cool navy neutrals (globals.css).
 * Water, greenery and hospitals keep a muted tint so they still read.
 *
 * Each rule matches layer IDs; the first match wins. Every rule sets the same
 * properties in both themes, so switching themes applies the other column.
 */

import type { LayerSpecification, StyleSpecification } from "maplibre-gl"

export type MapTheme = "light" | "dark"
type Paint = Record<string, unknown>
type Rule = { match: RegExp; light: Paint; dark: Paint }

/**
 * Roads fade when the whole city shows, so the priority colors under them read as areas
 * rather than fragments, and come back in full at street level.
 */
const ROAD_FADE = ["interpolate", ["linear"], ["zoom"], 12, 0.3, 15, 1]

const RULES: Rule[] = [
  {
    match: /^background$/,
    light: { "background-color": "#f3f6fb" },
    dark: { "background-color": "#0b1524" },
  },
  // Greenery, muted so it doesn't read as a priority color.
  {
    match: /^park$/,
    light: { "fill-color": "#e2ecdf", "fill-outline-color": "#cbdcc6" },
    dark: { "fill-color": "#12241f", "fill-outline-color": "#1b3129" },
  },
  {
    match: /^park_outline$/,
    light: { "line-color": "#cbdcc6" },
    dark: { "line-color": "#1b3129" },
  },
  {
    match: /^(landcover_(wood|grass|wetland)|landuse_(pitch|track|cemetery))$/,
    light: { "fill-color": "#dfe9da" },
    dark: { "fill-color": "#11211c" },
  },
  // Hospitals stay tinted: health teams look for them.
  {
    match: /^landuse_hospital$/,
    light: { "fill-color": "#f7e3e6" },
    dark: { "fill-color": "#2a1a26" },
  },
  {
    match: /^(landuse_(residential|school)|landcover_(sand|ice)|aeroway_fill)$/,
    light: { "fill-color": "#eaeff6" },
    dark: { "fill-color": "#101c30" },
  },
  {
    match: /^aeroway_(runway|taxiway)$/,
    light: { "line-color": "#e1e8f2" },
    dark: { "line-color": "#1a2740" },
  },
  {
    match: /^water$/,
    light: { "fill-color": "#c6d6ef" },
    dark: { "fill-color": "#0f2547" },
  },
  {
    match: /^waterway_(river|tunnel|other)$/,
    light: { "line-color": "#a9c0e6" },
    dark: { "line-color": "#17325c" },
  },
  // Roads: casings first, then major roads a step stronger than minor ones.
  {
    match: /_casing$/,
    light: { "line-color": "#d3dce8", "line-opacity": ROAD_FADE },
    dark: { "line-color": "#08101c", "line-opacity": ROAD_FADE },
  },
  {
    match: /_(link|secondary_tertiary|trunk_primary|motorway|motorway_link)$/,
    light: { "line-color": "#ffffff", "line-opacity": ROAD_FADE },
    dark: { "line-color": "#364766", "line-opacity": ROAD_FADE },
  },
  {
    match: /_(minor|service_track|street|path_pedestrian)$/,
    light: { "line-color": "#ffffff", "line-opacity": ROAD_FADE },
    dark: { "line-color": "#223150", "line-opacity": ROAD_FADE },
  },
  {
    match: /_rail(_hatching)?$/,
    light: { "line-color": "#c3ccd9", "line-opacity": ROAD_FADE },
    dark: { "line-color": "#2c3a55", "line-opacity": ROAD_FADE },
  },
  {
    match: /^building$/,
    light: { "fill-color": "#e1e8f2", "fill-outline-color": "#d3dce8" },
    dark: { "fill-color": "#18253b", "fill-outline-color": "#22334d" },
  },
  {
    match: /^building-3d$/,
    light: { "fill-extrusion-color": "#dbe3ee", "fill-extrusion-opacity": 0.9 },
    dark: { "fill-extrusion-color": "#1f2d45", "fill-extrusion-opacity": 0.9 },
  },
  {
    match: /^boundary_/,
    light: { "line-color": "#a3b4ca" },
    dark: { "line-color": "#3a4f6e" },
  },
  // Labels: places in the ink color, the rest muted.
  {
    match: /^label_/,
    light: { "text-color": "#0d1b2e", "text-halo-color": "#ffffff" },
    dark: { "text-color": "#e6ecf5", "text-halo-color": "#0b1524" },
  },
  {
    match: /^(water_name_|waterway_line_label)/,
    light: { "text-color": "#08307f", "text-halo-color": "#ffffff" },
    dark: { "text-color": "#7aa5f5", "text-halo-color": "#0b1524" },
  },
  {
    match: /^(poi_|airport|highway-name-)/,
    light: { "text-color": "#4a5a70", "text-halo-color": "#ffffff" },
    dark: { "text-color": "#a3b1c6", "text-halo-color": "#0b1524" },
  },
]

/** Paint properties a layer type takes: `fill-*` for fill, `text-*` for symbol, and so on. */
function prefixOf(type: string) {
  return type === "symbol" ? "text-" : `${type}-`
}

/**
 * The paint to set on one basemap layer in `theme`, or null to leave it as styled.
 * Properties that don't fit the layer's type are dropped, since MapLibre throws on them.
 */
export function basemapPaint(layer: { id: string; type: string }, theme: MapTheme): Paint | null {
  const paint = RULES.find((rule) => rule.match.test(layer.id))?.[theme]
  if (!paint) return null
  const prefix = prefixOf(layer.type)
  return Object.fromEntries(
    Object.entries(paint).filter(
      ([property]) =>
        property.startsWith(prefix) &&
        // `fill-*` would otherwise match fill-extrusion properties.
        (layer.type !== "fill" || !property.startsWith("fill-extrusion-")),
    ),
  )
}

/** A copy of `style` with every layer's paint recolored for `theme`. */
export function paintStyle(style: StyleSpecification, theme: MapTheme): StyleSpecification {
  return {
    ...style,
    layers: style.layers.map((layer) => {
      const paint = basemapPaint(layer, theme)
      return paint ? ({ ...layer, paint: { ...layer.paint, ...paint } } as LayerSpecification) : layer
    }),
  }
}
