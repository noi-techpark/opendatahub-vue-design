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
    return /\.(vue|ts)$/.test(path) && !/\.(test|stories)\.ts$/.test(path) ? [path] : []
  })
}

// Links open in the same tab: a component never decides on a new tab, the app passes `target` to
// SmartLink for the few links whose purpose is one. SmartLink only adds `rel` for that case.
const allowed = new Set(['components/actions/SmartLink/SmartLink.vue'])

const offenders = sources(root)
  .map((path) => path.slice(root.length + 1))
  .filter((path) => !allowed.has(path) && /_blank|window\.open\(/.test(readFileSync(join(root, path), 'utf8')))

describe('new tabs', () => {
  it('no component opens a new tab on its own', () => {
    expect(offenders).toEqual([])
  })
})
