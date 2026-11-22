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
