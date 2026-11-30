// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { isExternalHref } from './link'

const root = join(__dirname, '..')

function components(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name)
    if (statSync(path).isDirectory()) return components(path)
    return path.endsWith('.vue') ? [path] : []
  })
}

// A bare anchor with an app path reloads the page in an app that routes client-side. SmartLink is
// the one component that decides between the registered link component and a plain anchor.
const anchors = components(root)
  .filter((path) => !path.endsWith('SmartLink.vue'))
  .flatMap((path) =>
    [...readFileSync(path, 'utf8').matchAll(/<a\b[^>]*>/g)].map((match) => ({ path: path.slice(root.length + 1), tag: match[0].replace(/\s+/g, ' ') })),
  )

describe('internal links', () => {
  it('finds the anchors', () => {
    expect(anchors.length).toBeGreaterThan(0)
  })

  it.each(anchors.map((anchor) => [anchor.path, anchor.tag]))('%s: %s is no raw anchor with a bound or internal href', (_path, tag) => {
    expect(tag).not.toMatch(/(?:v-bind)?:href\b/)
    const literal = tag.match(/\shref="([^"]*)"/)?.[1]
    if (literal !== undefined) expect(literal.startsWith('#') || isExternalHref(literal)).toBe(true)
  })
})
