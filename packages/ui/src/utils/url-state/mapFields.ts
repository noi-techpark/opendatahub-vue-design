// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import { list, text } from './codecs'
import type { Codec } from './codecs'
import { mapView, selection } from './geo'
import type { MapViewport, Selection } from './geo'

/**
 * The parameters every map view shares (docs/adr/0002): `layers` (ids of the layers switched on;
 * absent means all), `map` (`zoom/lat/lon`) and `sel` (`layer:id`). Spread into a view's schema.
 */
export function mapUrlFields(): {
  layers: Codec<string[] | undefined>
  map: Codec<MapViewport | undefined>
  sel: Codec<Selection | undefined>
} {
  return {
    layers: list(text({ pattern: /^[^\s,]+$/, maxLength: 120 }), { optional: true, history: 'replace' }),
    map: mapView(),
    sel: selection(),
  }
}
