// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

/** Every string the sparkline writes itself. `{name}` marks a value it fills in. Pass translations. */
export interface SeriesSparklineLabels {
  /** What a screen reader reads of the line: `{label}`, `{min}`, `{max}` and `{latest}`, the last three with their unit. */
  description: string
  /** Read in place of the line when the range holds no value. */
  empty: string
  /** Read, and shown as a tooltip, in place of the line when the values could not be loaded. */
  failed: string
}

export const defaultSeriesSparklineLabels: SeriesSparklineLabels = {
  description: '{label}: {min} to {max}, latest {latest}',
  empty: 'No values',
  failed: 'The values could not be loaded',
}
