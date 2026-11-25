// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

/** Channels of a colour token (`--color-accent` holds `80 116 47`), read where the element sits so a themed subtree is honoured. */
export function tokenChannels(name: string, from: Element = document.documentElement): [number, number, number] {
  const raw = getComputedStyle(from).getPropertyValue(`--color-${name}`).trim()
  const channels = raw.split(/\s+/).map(Number)
  return channels.length === 3 && channels.every(Number.isFinite) ? (channels as [number, number, number]) : [0, 0, 0]
}

/** `#rrggbb` of a colour token. The drawing library takes hex only, so the value is built at runtime from the token and nothing is hard-coded. */
export function tokenHex(name: string, from?: Element): `#${string}` {
  return `#${tokenChannels(name, from)
    .map((channel) => Math.round(channel).toString(16).padStart(2, '0'))
    .join('')}`
}

/** `rgb(r, g, b)` of a colour token, the form MapLibre paint properties and canvas fills both take. */
export function tokenCss(name: string, from?: Element): string {
  return `rgb(${tokenChannels(name, from).join(', ')})`
}

/** Whether the token is defined where `from` sits; a missing one reads as black in `tokenChannels`. */
export function tokenExists(name: string, from: Element = document.documentElement): boolean {
  return getComputedStyle(from).getPropertyValue(`--color-${name}`).trim() !== ''
}

/** Channels of `#rgb`, `#rrggbb` or `rgb(r, g, b)`; undefined for any other form. */
export function parseColor(css: string): [number, number, number] | undefined {
  const text = css.trim()
  const hex = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(text)
  if (hex) {
    const digits = hex[1]!.length === 3 ? [...hex[1]!].map((d) => d + d) : hex[1]!.match(/../g)!
    return digits.map((d) => parseInt(d, 16)) as [number, number, number]
  }
  const rgb = /^rgba?\(\s*(\d+)[\s,]+(\d+)[\s,]+(\d+)/.exec(text)
  return rgb ? [Number(rgb[1]), Number(rgb[2]), Number(rgb[3])] : undefined
}

function luminance([r, g, b]: [number, number, number]): number {
  const channel = (value: number) => {
    const v = value / 255
    return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4
  }
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b)
}

export function contrastRatio(a: [number, number, number], b: [number, number, number]): number {
  const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x)
  return (light! + 0.05) / (dark! + 0.05)
}

/** Whether a line of this colour reads at 3:1 on a light basemap and on a dark one (MAP-102). A colour that cannot be read is refused. */
export function holdsOnBothBasemaps(css: string): boolean {
  const channels = parseColor(css)
  return !!channels && contrastRatio(channels, [255, 255, 255]) >= 3 && contrastRatio(channels, [24, 24, 28]) >= 3
}
