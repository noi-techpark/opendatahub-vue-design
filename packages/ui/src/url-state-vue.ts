// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

// Vue part of the URL state: `opendatahub-vue-design/url-state/vue`. The codecs and the schema are in
// `opendatahub-vue-design/url-state`, which has no Vue import.

export { urlStateEvent, useUrlState } from './utils/url-state/useUrlState'
export type { SetOptions, UrlRouter, UrlState, UseUrlStateOptions } from './utils/url-state/useUrlState'
export { mapUrlState } from './utils/url-state/mapUrlState'
export type { MapFlyTarget, MapUrlBinding, MapUrlFields, MapUrlOptions, MapUrlSource, MapUrlValues } from './utils/url-state/mapUrlState'
