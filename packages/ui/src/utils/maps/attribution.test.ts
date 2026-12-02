// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import { describe, expect, it } from 'vitest'
import type { AttributionOption } from './attribution'
import { FOLD_AFTER_MS, attributionPlan, escapeText, hasOsmCredit, keepLinksInTab, osmCredit } from './attribution'

describe('attributionPlan', () => {
  it('is the compact control, expanded at the start, by default', () => {
    expect(attributionPlan(undefined)).toEqual({ compact: true, foldedAtStart: false })
    expect(attributionPlan('auto')).toEqual({ compact: true, foldedAtStart: false })
  })

  it('has a full form and a form folded from the start', () => {
    expect(attributionPlan('full')).toEqual({ compact: false, foldedAtStart: false })
    expect(attributionPlan('compact')).toEqual({ compact: true, foldedAtStart: true })
  })

  it('folds on interaction, after five seconds or never, and carries the custom text', () => {
    expect(attributionPlan({})).toMatchObject({ compact: true, foldAfter: undefined })
    expect(attributionPlan({ collapse: 'timeout', custom: 'x' })).toMatchObject({ compact: true, foldAfter: FOLD_AFTER_MS, custom: 'x' })
    expect(attributionPlan({ collapse: 'never' }).compact).toBe(false)
  })

  it('has no form that leaves the credit out', () => {
    const options: AttributionOption[] = ['auto', 'full', 'compact', {}, { collapse: 'never' }, { collapse: 'timeout' }]
    for (const option of options) {
      const plan = attributionPlan(option)
      expect(Object.keys(plan)).not.toContain('hidden')
      expect(plan.compact === false || plan.compact === true).toBe(true)
    }
  })
})

describe('the OpenStreetMap credit', () => {
  const box = (html: string) => Object.assign(document.createElement('div'), { innerHTML: html })

  it('is complete when the credit names OpenStreetMap and links its licence', () => {
    expect(hasOsmCredit(box('<a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'))).toBe(true)
    expect(hasOsmCredit(box('OpenFreeMap <a href="https://openmaptiles.org">© OpenMapTiles</a> Data from <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'))).toBe(true)
  })

  it('is missing when the name or the licence link is', () => {
    expect(hasOsmCredit(box('Our tiles'))).toBe(false)
    expect(hasOsmCredit(box('OpenStreetMap, no link'))).toBe(false)
    expect(hasOsmCredit(box('<a href="https://www.openstreetmap.org/copyright">licence</a>'))).toBe(false)
  })

  it('is the credit the component appends, as a link to the licence', () => {
    expect(hasOsmCredit(box(osmCredit))).toBe(true)
  })

  it('escapes the text a page gives', () => {
    expect(escapeText('<img src=x onerror="a">&\'')).toBe('&lt;img src=x onerror=&quot;a&quot;&gt;&amp;&#39;')
  })
})

describe('keepLinksInTab', () => {
  const credits =
    '<a href="https://openfreemap.org" target="_blank">OpenFreeMap</a> <a href="https://www.openmaptiles.org/" target="_blank">© OpenMapTiles</a> Data from <a href="https://www.openstreetmap.org/copyright" target="_blank">OpenStreetMap</a>'
  const targets = (root: Element) => [...root.querySelectorAll('a')].map((anchor) => anchor.getAttribute('target'))
  const settled = () => new Promise((resolve) => setTimeout(resolve))

  it('opens the credits a style gives in the same tab', () => {
    const root = Object.assign(document.createElement('div'), { innerHTML: credits })
    keepLinksInTab(root)
    expect(targets(root)).toEqual([null, null, null])
    expect(hasOsmCredit(root)).toBe(true)
  })

  it('opens them in the same tab again when the control redraws them', async () => {
    const root = document.createElement('div')
    keepLinksInTab(root)
    const control = document.createElement('div')
    control.innerHTML = credits
    root.append(control)
    await settled()
    expect(targets(root)).toEqual([null, null, null])
    control.innerHTML = credits
    control.querySelector('a')!.setAttribute('target', '_blank')
    await settled()
    expect(targets(root)).toEqual([null, null, null])
  })

  it('stops watching once released', async () => {
    const root = document.createElement('div')
    keepLinksInTab(root)()
    root.innerHTML = credits
    await settled()
    expect(targets(root)).toEqual(['_blank', '_blank', '_blank'])
  })
})
