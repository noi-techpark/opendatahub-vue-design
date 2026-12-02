// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

// Attribution is mandatory and its form is an option (MAP-910). OpenStreetMap data is under the
// Open Database Licence: the credit must name OpenStreetMap and link its licence, visible at
// start, and may fold into an "(i)" after the first interaction or after five seconds as long as it
// stays findable. Nothing here removes the credit.

export type AttributionCollapse = 'interaction' | 'timeout' | 'never'

export type AttributionOption = 'auto' | 'full' | 'compact' | { custom?: string; collapse?: AttributionCollapse }

export interface AttributionPlan {
  /** MapLibre's compact control: a button that folds the text away. */
  compact: boolean
  /** Folded from the first frame (the `compact` form). */
  foldedAtStart: boolean
  /** Folds this many milliseconds after the start, when set. */
  foldAfter?: number
  /** Text of the caller, appended; escaped, never parsed as markup. */
  custom?: string
}

export const FOLD_AFTER_MS = 5000

export function attributionPlan(option: AttributionOption | undefined): AttributionPlan {
  if (option === undefined || option === 'auto') return { compact: true, foldedAtStart: false }
  if (option === 'full') return { compact: false, foldedAtStart: false }
  if (option === 'compact') return { compact: true, foldedAtStart: true }
  const collapse = option.collapse ?? 'interaction'
  return {
    compact: collapse !== 'never',
    foldedAtStart: false,
    foldAfter: collapse === 'timeout' ? FOLD_AFTER_MS : undefined,
    custom: option.custom,
  }
}

export const osmCopyright = 'https://www.openstreetmap.org/copyright'

/** The credit appended when a style leaves OpenStreetMap out. */
export const osmCredit = `<a href="${osmCopyright}">© OpenStreetMap contributors</a>`

const escapes: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }
export const escapeText = (value: string) => value.replace(/[&<>"']/g, (char) => escapes[char]!)

/** Whether the rendered attribution names OpenStreetMap and links its licence. */
export function hasOsmCredit(container: Element): boolean {
  const named = /openstreetmap/i.test(container.textContent ?? '')
  const linked = [...container.querySelectorAll('a')].some((anchor) => (anchor.getAttribute('href') ?? '').includes('openstreetmap.org/copyright'))
  return named && linked
}

/**
 * Keeps every link under `root` in the same tab: a style's attribution HTML is rendered as given, and
 * the OpenFreeMap, OpenMapTiles and OpenStreetMap credits of the default style carry a `target`.
 * The control redraws its HTML on style and source changes, so the links are cleared whenever it does.
 * Returns the function that stops watching.
 */
export function keepLinksInTab(root: Element): () => void {
  const clear = () => {
    for (const anchor of root.querySelectorAll('a[target]')) anchor.removeAttribute('target')
  }
  clear()
  const observer = new MutationObserver(clear)
  observer.observe(root, { childList: true, subtree: true, attributes: true, attributeFilter: ['target'] })
  return () => observer.disconnect()
}
