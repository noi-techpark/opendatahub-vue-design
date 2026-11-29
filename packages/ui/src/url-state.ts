// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

// URL state entry point: `opendatahub-vue-design/url-state`. The view state of a page as query parameters
// (docs/adr/0002), with no Vue and no maplibre-gl import. `opendatahub-vue-design/url-state/vue` holds the
// composable and the map binding.

export { bbox, coordinateDigits, layerFilter, layerIds, mapView, parseSelectionKey, selection, selectionKey, shape } from './utils/url-state/geo'
export type { MapViewport, Selection, ShapeOptions } from './utils/url-state/geo'
export type { LayerFilter } from './utils/maps/layerFilters'
export { fieldKey, flag, int, isDefault, list, oneOf, text, triState } from './utils/url-state/codecs'
export type { Codec, CodecOptions, HistoryMode, IntOptions, ListOptions, TextOptions } from './utils/url-state/codecs'
export { defineUrlSchema, isQueryOnlyChange, serialize, toParams, toQueryRecord, urlBudget, urlQuery } from './utils/url-state/schema'
export type { Fields, ParamsInput, QueryRecord, UrlDiff, UrlSchema, UrlStateOf } from './utils/url-state/schema'
