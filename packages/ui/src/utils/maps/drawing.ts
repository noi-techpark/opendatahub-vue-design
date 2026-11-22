// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import type { Map as MapLibreMap } from 'maplibre-gl'
import type { GeoJSONStoreFeatures, TerraDraw } from 'terra-draw'
import { tokenHex } from './colors'
import type { MapGeometry } from './types'

export type DrawTool = 'point' | 'linestring' | 'polygon' | 'rectangle'

export interface DrawingOptions {
  /** Lets the finished shape be reshaped: drag it, drag a vertex, add one at a midpoint, delete one. */
  editable: boolean
  /** The shape changed: drawn to completion or edited. `undefined` when it was removed. */
  onChange: (geometry: MapGeometry | undefined, origin: 'draw' | 'edit') => void
  /** The tool in use finished its shape or was cancelled, so no tool is active any more. */
  onIdle?: () => void
}

/** The one drawing core behind the area filter and the geometry editor: one shape at a time on a MapLibre map. */
export interface Drawing {
  /** Starts drawing a new shape; finishing it replaces the current one. */
  start: (tool: DrawTool) => void
  /** Leaves the active tool; an unfinished shape is dropped. */
  cancel: () => void
  /** Replaces the current shape without emitting a change; `tool` names the mode that edits it (a polygon edits as a rectangle only when it was drawn as one). */
  show: (geometry: MapGeometry | undefined, tool?: DrawTool) => void
  /** Removes the shape and emits a change. */
  clear: () => void
  destroy: () => void
}

const modeOf: Record<MapGeometry['type'], DrawTool> = { Point: 'point', LineString: 'linestring', Polygon: 'polygon' }
const INTERNAL = ['selectionPoint', 'midPoint', 'closingPoint', 'snappingPoint', 'coordinatePoint', 'editedPoint', 'currentlyDrawing']

/**
 * Attaches terra-draw to a map whose style is loaded. Both libraries are imported here, on first
 * use, so a page that only shows markers never loads the drawing code.
 */
export async function createDrawing(map: MapLibreMap, element: Element, options: DrawingOptions): Promise<Drawing> {
  const [terra, { TerraDrawMapLibreGLAdapter }] = await Promise.all([import('terra-draw'), import('terra-draw-maplibre-gl-adapter')])
  const ink = tokenHex('ink', element)
  const accent = tokenHex('accent', element)
  const surface = tokenHex('surface', element)

  const flags = {
    point: { feature: { draggable: true } },
    linestring: { feature: { draggable: true, coordinates: { midpoints: true, draggable: true, deletable: true } } },
    polygon: { feature: { draggable: true, coordinates: { midpoints: true, draggable: true, deletable: true } } },
    rectangle: { feature: { draggable: true, coordinates: { resizable: 'opposite' as const } } },
  }

  const draw: TerraDraw = new terra.TerraDraw({
    adapter: new TerraDrawMapLibreGLAdapter({ map }),
    modes: [
      new terra.TerraDrawPointMode({ styles: { pointColor: ink, pointOutlineColor: surface, pointWidth: 7, pointOutlineWidth: 2 } }),
      new terra.TerraDrawLineStringMode({ styles: { lineStringColor: ink, lineStringWidth: 2, closingPointColor: surface, closingPointOutlineColor: ink, closingPointWidth: 5, closingPointOutlineWidth: 2 } }),
      new terra.TerraDrawPolygonMode({
        styles: { fillColor: ink, fillOpacity: 0.08, outlineColor: ink, outlineWidth: 2, closingPointColor: surface, closingPointOutlineColor: ink, closingPointWidth: 5, closingPointOutlineWidth: 2 },
      }),
      new terra.TerraDrawRectangleMode({ styles: { fillColor: ink, fillOpacity: 0.08, outlineColor: ink, outlineWidth: 2 }, drawInteraction: 'click-move-or-drag' }),
      new terra.TerraDrawSelectMode({
        flags,
        styles: {
          selectedPointColor: accent,
          selectedPointOutlineColor: surface,
          selectedPointWidth: 7,
          selectedLineStringColor: accent,
          selectedLineStringWidth: 3,
          selectedPolygonColor: accent,
          selectedPolygonFillOpacity: 0.12,
          selectedPolygonOutlineColor: accent,
          selectedPolygonOutlineWidth: 2,
          selectionPointColor: surface,
          selectionPointOutlineColor: accent,
          selectionPointWidth: 5,
          selectionPointOutlineWidth: 2,
          midPointColor: surface,
          midPointOutlineColor: accent,
          midPointWidth: 4,
          midPointOutlineWidth: 1,
        },
      }),
    ],
  })

  const shapes = () => draw.getSnapshot().filter((feature) => !INTERNAL.some((key) => feature.properties[key]))
  const current = () => shapes()[0]?.geometry as MapGeometry | undefined

  function settle(id: string | number) {
    if (!options.editable) return draw.setMode('static')
    draw.setMode('select')
    draw.selectFeature(id)
  }

  draw.on('finish', (id, context) => {
    if (context.action === 'draw') {
      const drawn = shapes().find((feature) => feature.id === id)
      if (!drawn) return
      const stale = shapes().filter((feature) => feature.id !== id).map((feature) => feature.id as string)
      if (stale.length) draw.removeFeatures(stale)
      settle(id)
      options.onIdle?.()
      options.onChange(drawn.geometry as MapGeometry, 'draw')
    } else {
      options.onChange(current(), 'edit')
    }
  })

  draw.start()
  draw.setMode('static')

  function show(geometry: MapGeometry | undefined, tool?: DrawTool) {
    draw.clear()
    if (!geometry) return draw.setMode('static')
    const mode = tool ?? modeOf[geometry.type]
    const feature = { type: 'Feature', geometry, properties: { mode } } as GeoJSONStoreFeatures
    const [result] = draw.addFeatures([feature])
    if (!result?.valid) return draw.setMode('static')
    const added = shapes()[0]
    if (added) settle(added.id as string)
  }

  return {
    start(tool) {
      draw.setMode(tool)
    },
    cancel() {
      const keep = current()
      draw.setMode('static')
      if (keep) show(keep)
      options.onIdle?.()
    },
    show,
    clear() {
      draw.clear()
      draw.setMode('static')
      options.onChange(undefined, 'edit')
    },
    destroy() {
      if (draw.enabled) draw.stop()
    },
  }
}
