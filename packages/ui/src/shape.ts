// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

// Shape entry point: `opendatahub-vue-design/shape`. The area shape and WKT helpers of the map module
// with no Vue and no maplibre-gl import, for code that checks or simplifies the `shape` of a search
// without a map (catalog ADR 0033). `opendatahub-vue-design/map` exports the same functions.

export { bboxOf, distinctVertices, parseShape, polygonsOf, rectangle, shapeLimits, simplifyShape, validateShape, vertexCount } from './utils/maps/shape'
export type { Shape, ShapeErrorCode, ShapeResult, SimplifyResult } from './utils/maps/shape'
export { parseWkt, toWkt } from './utils/maps/wkt'
export type { WktErrorCode, WktGeometry, WktResult } from './utils/maps/wkt'
export type { Bbox, MultiPolygonGeometry, PolygonGeometry, Position } from './utils/maps/types'
