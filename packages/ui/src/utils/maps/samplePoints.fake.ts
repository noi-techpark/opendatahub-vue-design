// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import type { MapPoint } from '../../components/maps/MapView/MapView.vue'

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

/** `count` places scattered around South Tyrol, the same on every call, for the clustering stories. */
export function scatteredPoints(count: number): MapPoint[] {
  let seed = 7
  const next = () => {
    seed = (seed * 16807) % 2147483647
    return seed / 2147483647
  }
  return Array.from({ length: count }, (_, index) => ({
    id: `p${index}`,
    lng: 10.6 + next() * 1.6,
    lat: 46.35 + next() * 0.65,
    label: `Parking ${index + 1}`,
    initial: 'P',
    kind: 'parking',
  }))
}
