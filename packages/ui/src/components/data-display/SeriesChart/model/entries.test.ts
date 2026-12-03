// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import { describe, expect, it } from 'vitest'
import { LEGEND_WIDE_FROM, LEGEND_WIDE_HYSTERESIS, legendIsWide } from './entries'

describe('legendIsWide', () => {
  it('turns wide at the width and not before', () => {
    expect(legendIsWide(LEGEND_WIDE_FROM - 1, false)).toBe(false)
    expect(legendIsWide(LEGEND_WIDE_FROM, false)).toBe(true)
  })

  it('stays wide until the chart is narrower by the hysteresis, so a scrollbar cannot flip it', () => {
    expect(legendIsWide(LEGEND_WIDE_FROM - 15, true)).toBe(true)
    expect(legendIsWide(LEGEND_WIDE_FROM - LEGEND_WIDE_HYSTERESIS, true)).toBe(true)
    expect(legendIsWide(LEGEND_WIDE_FROM - LEGEND_WIDE_HYSTERESIS - 1, true)).toBe(false)
  })
})
