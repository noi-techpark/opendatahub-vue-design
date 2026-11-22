// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import { inject, provide } from 'vue'
import type { Component, InjectionKey } from 'vue'

const linkComponentKey: InjectionKey<Component> = Symbol('link-component')

/**
 * Registers the component that renders internal links (the router's `RouterLink`, which must
 * accept a `to` prop). Call it once in the root component; every component of the library that
 * takes an `href` then navigates without a page load.
 */
export function provideLinkComponent(component: Component) {
  provide(linkComponentKey, component)
}

export function useLinkComponent(): Component | undefined {
  return inject(linkComponentKey, undefined)
}

// A scheme (http:, mailto:, tel:) or a protocol-relative URL leaves the app.
const externalPattern = /^([a-z][a-z0-9+.-]*:|\/\/)/i

export function isExternalHref(href: string): boolean {
  return externalPattern.test(href)
}

/** Paths that the app's router can resolve: absolute (`/datasets`) or query-only (`?tab=x`). */
export function isInternalPath(href: string): boolean {
  return !isExternalHref(href) && (href.startsWith('/') || href.startsWith('?'))
}
