// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'

const root = join(__dirname, '..')

function sources(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name)
    if (statSync(path).isDirectory()) return sources(path)
    return /\.vue$|(?<!\.test|\.stories|\.fake)\.ts$/.test(path) ? [path] : []
  })
}

// `overflow-x-auto` computes `overflow-y` to `auto` as well, so a child that sticks out by a pixel
// (an underline's negative margin, a focus outline) shows a vertical scrollbar thumb. Each sideways
// scroll container says what its vertical axis does.
describe('sideways scroll containers', () => {
  const classStrings = sources(root).flatMap((path) =>
    [...readFileSync(path, 'utf8').matchAll(/["'`]([^"'`]*\boverflow-x-(?:auto|scroll)\b[^"'`]*)["'`]/g)].map((match) => ({ path: path.slice(root.length + 1), classes: match[1]! })),
  )

  it('finds the containers', () => {
    expect(classStrings.length).toBeGreaterThan(0)
  })

  it.each(classStrings.map((entry) => [entry.path, entry.classes]))('%s sets overflow-y next to overflow-x: %s', (_path, classes) => {
    expect(classes).toMatch(/\boverflow-y-(?:hidden|auto|clip)\b/)
  })
})
