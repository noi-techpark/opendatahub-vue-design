// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

// Map entry point: `opendatahub-vue-design/map`. maplibre-gl and terra-draw are optional peers, so
// nothing here is reachable from the main entry.

export { default as MapView } from './components/maps/MapView/MapView.vue'
export type { MapFeature, MapKinds, MapKindStyle, MapPoint, MapShape, MapTileSource, MapViewLabels } from './components/maps/MapView/MapView.vue'
export { allLayers, leafLayers } from './utils/maps/contract'
export type {
  ClusterStrategy,
  LiveMarker,
  MapAreaContext,
  MapClearEvent,
  MapClusterEvent,
  MapClustering,
  MapErrorEvent,
  MapFeatureGeometry,
  MapFeatureInput,
  MapFeatureState,
  MapFeatureStyle,
  MapFeaturesSource,
  MapGroup,
  MapGroupEvent,
  MapGrouping,
  MapHoverEvent,
  MapInView,
  MapLayerFeature,
  MapLayerMarker,
  MapLayerSource,
  MapLayerSpec,
  MapLiveSource,
  MapMarker,
  MapSelectEvent,
  MapSelectSource,
  MapStateEvent,
  MapTileProperties,
  MapTilesSource,
  MarkerShape,
} from './utils/maps/contract'
export { mapSymbolPaths } from './utils/maps/symbols'
export type { MapSymbol } from './utils/maps/symbols'
export { groupByCoordinate, groupByParentId, groupByProperty, resolveGroups } from './utils/maps/grouping'
export { bandedRadius, bandGeometry, tallestPin } from './utils/maps/bands'
export { resolveClustering } from './utils/maps/clustering'
export type { AttributionOption } from './utils/maps/attribution'
export { bboxOf, parseShape, polygonsOf, rectangle, shapeLimits, simplifyShape, validateShape, vertexCount } from './utils/maps/shape'
export type { Shape, ShapeErrorCode, ShapeResult, SimplifyResult } from './utils/maps/shape'
export { kindColor } from './utils/maps/pin'
export { mapKindTokens } from './utils/maps/kinds'
export { configureMap, configuredMapStyle, defaultMapStyle } from './utils/maps/useMapInstance'
export type { MapConfig } from './utils/maps/useMapInstance'
export { bboxOfGeometry, bboxToPolygon, withinArea } from './utils/maps/geo'
export { parseWkt, toWkt } from './utils/maps/wkt'
export type { WktErrorCode, WktGeometry, WktResult } from './utils/maps/wkt'
export type { Bbox, GeometryKind, MapGeometry, MapShapeGeometry, MultiPolygonGeometry, PolygonGeometry, Position } from './utils/maps/types'
export { default as MapAreaFilter } from './components/maps/MapAreaFilter/MapAreaFilter.vue'
export type { AreaFilterValue, MapAreaFilterLabels } from './components/maps/MapAreaFilter/MapAreaFilter.vue'
export { default as GeometryEditor } from './components/maps/GeometryEditor/GeometryEditor.vue'
export type { GeometryEditorError, GeometryEditorLabels } from './components/maps/GeometryEditor/GeometryEditor.vue'
export { default as MapLayerRail } from './components/maps/MapLayerRail/MapLayerRail.vue'
export { default as MapLayerList } from './components/maps/MapLayerList/MapLayerList.vue'
export type { MapLayer, MapLayerEntry, MapLayerListing } from './components/maps/MapLayerList/MapLayerList.vue'
export { default as MapLayerFilters } from './components/maps/MapLayerFilters/MapLayerFilters.vue'
export type { MapLayerFiltersLabels } from './components/maps/MapLayerFilters/MapLayerFilters.vue'
export { layerFilterProblem, restrictLayerFilter } from './utils/maps/layerFilters'
export type { LayerFilter } from './utils/maps/layerFilters'
