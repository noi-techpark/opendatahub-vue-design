// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

/** Longitude and latitude in degrees (WGS 84), in GeoJSON order. */
export type Position = [lng: number, lat: number]

/** West, south, east, north in degrees. */
export type Bbox = [west: number, south: number, east: number, north: number]

export interface PointGeometry {
  type: 'Point'
  coordinates: Position
}

export interface LineStringGeometry {
  type: 'LineString'
  coordinates: Position[]
}

export interface PolygonGeometry {
  type: 'Polygon'
  coordinates: Position[][]
}

/** The geometries the map components draw and edit; structurally GeoJSON geometries. */
export type MapGeometry = PointGeometry | LineStringGeometry | PolygonGeometry

export type GeometryKind = MapGeometry['type']

export interface MultiLineStringGeometry {
  type: 'MultiLineString'
  coordinates: Position[][]
}

export interface MultiPolygonGeometry {
  type: 'MultiPolygon'
  coordinates: Position[][][]
}

/** The line and area geometries `MapView` draws as shapes; structurally GeoJSON geometries. */
export type MapShapeGeometry = LineStringGeometry | PolygonGeometry | MultiLineStringGeometry | MultiPolygonGeometry
