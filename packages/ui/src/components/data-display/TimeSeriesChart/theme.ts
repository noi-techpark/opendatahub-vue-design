// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

export interface ChartTheme {
  ink: string
  inkMuted: string
  inkSubtle: string
  line: string
  surface: string
  fontFamily: string
  /** `--color-chart-1` to `--color-chart-8`, in order. */
  palette: string[]
}

const PALETTE_SIZE = 8

// A canvas cannot read `var()` or Tailwind classes, so the tokens are read once per update from
// the element the chart sits in; a theme override on an ancestor is picked up the same way.
function channels(style: CSSStyleDeclaration, name: string): string {
  const value = style.getPropertyValue(`--color-${name}`).trim()
  return value ? `rgb(${value.split(/\s+/).join(', ')})` : ''
}

export function readTheme(root: Element): ChartTheme {
  const style = getComputedStyle(root)
  return {
    ink: channels(style, 'ink'),
    inkMuted: channels(style, 'ink-muted'),
    inkSubtle: channels(style, 'ink-subtle'),
    line: channels(style, 'line'),
    surface: channels(style, 'surface'),
    fontFamily: style.fontFamily,
    palette: Array.from({ length: PALETTE_SIZE }, (_, i) => channels(style, `chart-${i + 1}`)),
  }
}

/** Resolves any CSS colour, including `rgb(var(--color-chart-3))`, to a value a canvas accepts. */
export function resolveColour(root: HTMLElement, value: string): string {
  const probe = document.createElement('span')
  probe.style.color = value
  root.appendChild(probe)
  const resolved = getComputedStyle(probe).color
  probe.remove()
  return resolved || value
}
