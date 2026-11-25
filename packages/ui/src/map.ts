// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

// Map entry point: `@odh/design-system/map`. maplibre-gl and terra-draw are optional peers, so
// nothing here is reachable from the main entry.

export { default as MapView } from './components/maps/MapView/MapView.vue'
export type { MapFeature, MapKinds, MapKindStyle, MapPoint, MapShape, MapTileSource, MapViewLabels } from './components/maps/MapView/MapView.vue'
export { kindColor } from './utils/maps/pin'
export { mapKindTokens } from './utils/maps/kinds'
export { configureMap, configuredMapStyle, defaultMapStyle } from './utils/maps/useMapInstance'
export type { MapConfig } from './utils/maps/useMapInstance'
export { bboxOfGeometry, bboxToPolygon, withinArea } from './utils/maps/geo'
export { parseWkt, toWkt } from './utils/maps/wkt'
export type { WktErrorCode, WktResult } from './utils/maps/wkt'
export type { Bbox, GeometryKind, MapGeometry, MapShapeGeometry, Position } from './utils/maps/types'
export { default as MapAreaFilter } from './components/maps/MapAreaFilter/MapAreaFilter.vue'
export type { AreaFilterValue, MapAreaFilterLabels } from './components/maps/MapAreaFilter/MapAreaFilter.vue'
export { default as GeometryEditor } from './components/maps/GeometryEditor/GeometryEditor.vue'
export type { GeometryEditorError, GeometryEditorLabels } from './components/maps/GeometryEditor/GeometryEditor.vue'
export { default as MapLayerRail } from './components/maps/MapLayerRail/MapLayerRail.vue'
export type { MapLayer } from './components/maps/MapLayerRail/MapLayerRail.vue'
