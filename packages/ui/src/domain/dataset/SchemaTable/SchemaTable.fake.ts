// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import type { SchemaField } from './SchemaTable.vue'
import samples from './SchemaTable.samples.json'

// Synthetic schemas with the shape and size of two analysed distributions: a content record of about 190
// fields with nested objects, lists and keyed maps, and a flat timeseries. Names, ids, coordinates and
// provider strings are made up.
export const contentSchema = samples.content as SchemaField[]
export const timeseriesSchema = samples.timeseries as SchemaField[]
