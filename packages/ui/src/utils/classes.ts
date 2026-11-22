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
