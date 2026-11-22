// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import type { MapKinds, MapPoint, MapShape } from '../../components/maps/MapView/MapView.vue'

// Parking places around South Tyrol with approximate coordinates, shared by the map stories.
export const parkingPoints: MapPoint[] = [
  { id: 'bz-centro', lng: 11.3547, lat: 46.4983, label: 'P1 Bolzano Centro', initial: 'P', kind: 'parking' },
  { id: 'bz-stazione', lng: 11.3588, lat: 46.4975, label: 'Parking Stazione Bolzano', initial: 'P', kind: 'parking' },
  { id: 'bz-fiera', lng: 11.329, lat: 46.496, label: 'Parking Fiera', initial: 'P', kind: 'parking' },
  { id: 'bz-ospedale', lng: 11.334, lat: 46.489, label: 'Parking Ospedale', initial: 'P', kind: 'parking' },
  { id: 'bz-sud', lng: 11.3405, lat: 46.4705, label: 'Park and ride Bolzano Sud', initial: 'R', kind: 'park-and-ride' },
  { id: 'me-teatro', lng: 11.1594, lat: 46.6697, label: 'Parking Theater Merano', initial: 'P', kind: 'parking' },
  { id: 'me-roma', lng: 11.1655, lat: 46.668, label: 'Via Roma sensors', initial: 'S', kind: 'sensors' },
  { id: 'br-stadtpark', lng: 11.6556, lat: 46.717, label: 'Parking Stadtpark', initial: 'P', kind: 'parking' },
  { id: 'bru-ride', lng: 11.939, lat: 46.796, label: 'Park and ride Brunico', initial: 'R', kind: 'park-and-ride' },
  { id: 'ora-stazione', lng: 11.2995, lat: 46.32, label: 'Parking Stazione Ora', initial: 'R', kind: 'park-and-ride' },
  { id: 'vi-centro', lng: 11.431, lat: 46.897, label: 'Parking Vipiteno', initial: 'P', kind: 'parking' },
  { id: 'si-centro', lng: 10.774, lat: 46.628, label: 'Parking Silandro', initial: 'P', kind: 'parking' },
]

/** Colours and names for the kinds of the sample data, from the map kind tokens. */
export const sampleKinds: MapKinds = {
  parking: { color: 'map-kind-1', label: 'Car park' },
  'park-and-ride': { color: 'map-kind-2', label: 'Park and ride' },
  sensors: { color: 'map-kind-3', label: 'Sensors' },
  charging: { color: 'map-kind-4', label: 'Charging station' },
  bike: { color: 'map-kind-5', label: 'Bike rental' },
  trail: { color: 'map-kind-6', label: 'Trail' },
  zone: { color: 'map-kind-7', label: 'Zone' },
}

const kinds = [
  { kind: 'parking', initial: 'P', name: 'Parking' },
  { kind: 'sensors', initial: 'S', name: 'Sensors' },
  { kind: 'charging', initial: 'E', name: 'Charging station' },
  { kind: 'bike', initial: 'B', name: 'Bike rental' },
]

/** `count` places of four kinds scattered around South Tyrol, the same on every call, for the clustering stories. */
export function scatteredPoints(count: number): MapPoint[] {
  let seed = 7
  const next = () => {
    seed = (seed * 16807) % 2147483647
    return seed / 2147483647
  }
  return Array.from({ length: count }, (_, index) => {
    const { kind, initial, name } = kinds[Math.floor(next() * kinds.length)]!
    return { id: `p${index}`, lng: 10.6 + next() * 1.6, lat: 46.35 + next() * 0.65, label: `${name} ${index + 1}`, initial, kind }
  })
}

/** A trail and two areas around Bolzano and Brunico, for the geometry story. */
export const sampleShapes: MapShape[] = [
  {
    id: 'trail-schlern',
    label: 'Schlern circuit',
    kind: 'trail',
    geometry: { type: 'LineString', coordinates: [[11.55, 46.51], [11.58, 46.53], [11.62, 46.52], [11.66, 46.54], [11.7, 46.52], [11.74, 46.5]] },
  },
  {
    id: 'zone-bolzano',
    label: 'Bolzano low emission zone',
    kind: 'zone',
    geometry: { type: 'Polygon', coordinates: [[[11.32, 46.48], [11.39, 46.47], [11.41, 46.51], [11.35, 46.53], [11.31, 46.51], [11.32, 46.48]]] },
  },
  {
    id: 'zone-brunico',
    label: 'Brunico pedestrian areas',
    kind: 'zone',
    geometry: {
      type: 'MultiPolygon',
      coordinates: [
        [[[11.92, 46.79], [11.95, 46.79], [11.95, 46.81], [11.92, 46.81], [11.92, 46.79]]],
        [[[11.96, 46.8], [11.98, 46.8], [11.98, 46.815], [11.96, 46.815], [11.96, 46.8]]],
      ],
    },
  },
]
