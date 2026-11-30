// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

export const focusRing =
  'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus'

// Grows the pointer target to 44px on touch screens without changing the visual size, for
// controls the design draws smaller than that (card actions, chips).
export const touchTarget =
  "relative pointer-coarse:before:absolute pointer-coarse:before:left-1/2 pointer-coarse:before:top-1/2 pointer-coarse:before:h-touch pointer-coarse:before:min-w-touch pointer-coarse:before:w-full pointer-coarse:before:-translate-x-1/2 pointer-coarse:before:-translate-y-1/2 pointer-coarse:before:content-['']"

// Makes the link's box cover its positioned ancestor, so a whole card is one target while the
// markup keeps a single link with a meaningful name. The ring is drawn on the pseudo-element.
export const stretchedLink =
  "after:absolute after:inset-0 after:rounded-control after:content-[''] focus-visible:outline-none focus-visible:after:outline focus-visible:after:outline-2 focus-visible:after:outline-offset-2 focus-visible:after:outline-focus"

// Horizontal page gutters, one set for every region that sits on the app frame.
export const containerPadding = 'px-4 sm:px-6 lg:px-10'

// The one frame every page region shares: header, content and footer line up on it at any
// viewport. Backgrounds and borders may stay full-bleed outside it.
export const container = `mx-auto w-full max-w-container ${containerPadding}`

// A horizontally scrolling strip (tabs, link tabs) that never scrolls vertically and draws no native
// scrollbar, so the strip is as tall with overflow as without and nothing can add a thumb under it.
// A bare overflow-x: auto makes the vertical axis `auto` too, so any child that sticks out by a pixel
// (a `-mb-px` underline, a focus outline) would turn into a vertical scrollbar. Pair it with
// `scrollStripFade` and the `data-overflow` attribute of `useScrollOverflow`, which say that it scrolls.
export const scrollStrip =
  'overflow-x-auto overflow-y-hidden overscroll-x-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden'

// Fades the edge that still hides content, set by `data-overflow` (`start`, `end` or `both`).
export const scrollStripFade =
  'data-[overflow=end]:[mask-image:linear-gradient(to_right,#000_calc(100%-2rem),transparent)] data-[overflow=start]:[mask-image:linear-gradient(to_left,#000_calc(100%-2rem),transparent)] data-[overflow=both]:[mask-image:linear-gradient(to_right,transparent,#000_2rem,#000_calc(100%-2rem),transparent)]'

// The 1px rule under a tab strip, drawn inside the strip so the active tab's 2px underline covers it
// without overlapping the strip's edge.
export const tabRule = 'shadow-[inset_0_-1px_0_rgb(var(--color-line))]'

// Focus ring drawn inside the tab, so the strip's clipping edge never cuts it.
export const insetFocusRing =
  'focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-focus'

// Text that cannot break at a space (a bitstring, a URL, an id) wraps anywhere inside its cell instead
// of pushing the column, and with it the row, out of the table. Unlike `break-words`, `anywhere` also
// lowers the cell's minimum width, which is what keeps an auto-layout column from growing to the
// word. Set on the `<table>`: the property is inherited, so slot content is covered too.
export const wrapAnywhere = '[overflow-wrap:anywhere]'
