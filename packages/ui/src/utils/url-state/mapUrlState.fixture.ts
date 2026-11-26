// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import { layerIds, mapView, selection } from './geo'
import type { MapUrlFields } from './mapUrlState'

// The names a test app picks; the library fixes none.
export const mapFields = { layers: layerIds(), map: mapView(), sel: selection() }
export const mapNames: MapUrlFields<'layers', 'map', 'sel'> = { layers: 'layers', view: 'map', selection: 'sel' }
