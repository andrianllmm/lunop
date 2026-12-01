import type { StyleSpecification } from "maplibre-gl"
import { describe, expect, it } from "vitest"

import { basemapPaint, paintStyle } from "./map-palette"

describe("basemapPaint", () => {
  it("recolors a layer for the theme", () => {
    expect(basemapPaint({ id: "water", type: "fill" }, "dark")).toEqual({ "fill-color": "#0f2547" })
  })

  it("drops properties the layer type does not take", () => {
    expect(basemapPaint({ id: "waterway_line_label", type: "symbol" }, "light")).toEqual({
      "text-color": "#08307f",
      "text-halo-color": "#ffffff",
    })
    expect(basemapPaint({ id: "building", type: "line" }, "light")).toEqual({})
  })

  it("keeps fill-extrusion paint off flat fills", () => {
    expect(basemapPaint({ id: "building-3d", type: "fill" }, "light")).toEqual({})
    expect(basemapPaint({ id: "building-3d", type: "fill-extrusion" }, "light")).toEqual({
      "fill-extrusion-color": "#dbe3ee",
      "fill-extrusion-opacity": 0.9,
    })
  })

  it("leaves unknown layers as styled", () => {
    expect(basemapPaint({ id: "road_one_way_arrow", type: "symbol" }, "light")).toBeNull()
  })
})

describe("paintStyle", () => {
  it("merges the new paint over the old and keeps the rest", () => {
    const style = {
      version: 8,
      sources: {},
      layers: [
        { id: "water", type: "fill", source: "x", paint: { "fill-color": "red", "fill-opacity": 0.5 } },
        { id: "road_one_way_arrow", type: "symbol", source: "x" },
      ],
    } as StyleSpecification
    const out = paintStyle(style, "light")
    expect(out.layers[0]).toMatchObject({ paint: { "fill-color": "#c6d6ef", "fill-opacity": 0.5 } })
    expect(out.layers[1]).toBe(style.layers[1])
  })
})
