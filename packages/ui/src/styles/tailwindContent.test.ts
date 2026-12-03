// @vitest-environment node
// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import { existsSync, readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { dirname, join, relative, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'

const require = createRequire(import.meta.url)
const content = require('../../tailwind/content.cjs') as Record<string, string[]>
const src = fileURLToPath(new URL('..', import.meta.url))
const dist = resolve(src, '..', 'dist').split('\\').join('/')

// What a consumer's Tailwind scans is matched against built paths, which keep the folders of the sources
const patternsOf = (name: string) =>
  content[name]!.map((pattern) => {
    expect(pattern.startsWith(`${dist}/`), pattern).toBe(true)
    const glob = pattern.slice(dist.length + 1)
    const source = glob.replace(/\*\*\/|\*|[.+^${}()|[\]\\]/g, (token) => (token === '**/' ? '(?:.*/)?' : token === '*' ? '[^/]*' : `\\${token}`))
    return new RegExp(`^${source}$`)
  })

const builtPath = (file: string) => {
  const path = relative(src, file).split('\\').join('/')
  return path.endsWith('.vue') ? `${path}.js` : path.replace(/\.ts$/, '.js')
}

const resolveImport = (from: string, specifier: string): string | undefined => {
  const base = resolve(dirname(from), specifier)
  return [base, `${base}.ts`, `${base}.vue`, join(base, 'index.ts')].find((candidate) => /\.(ts|vue)$/.test(candidate) && existsSync(candidate))
}

// Every source a component imports by a relative path, itself included
function closure(entry: string, seen = new Set<string>()): Set<string> {
  if (seen.has(entry)) return seen
  seen.add(entry)
  const code = readFileSync(entry, 'utf8')
  for (const match of code.matchAll(/(?:from|import)\s*\(?\s*['"](\.[^'"]+)['"]/g)) {
    const file = resolveImport(entry, match[1]!)
    if (file != null) closure(file, seen)
  }
  return seen
}

// Each list stands for the components of a group; a component moved or a part it starts to import must still be scanned
const groups: Record<string, string[]> = {
  charts: ['components/data-display/SeriesChart/SeriesChart.vue', 'components/data-display/SeriesSparkline/SeriesSparkline.vue'],
}

describe('tailwind-content', () => {
  it('lists `all` and one scan per group below', () => {
    expect(Object.keys(content).sort()).toEqual(['all', ...Object.keys(groups)].sort())
  })

  it.each(Object.entries(groups))('has every file the %s import', (name, entries) => {
    const patterns = patternsOf(name)
    const files = new Set(entries.flatMap((entry) => [...closure(join(src, entry))]))
    expect(files.size).toBeGreaterThan(entries.length)
    for (const file of files) expect(patterns.some((p) => p.test(builtPath(file))), `${builtPath(file)} is imported but not scanned by "${name}"`).toBe(true)
  })

  it('is what package.json exports', () => {
    const exports = JSON.parse(readFileSync(join(src, '..', 'package.json'), 'utf8')).exports as Record<string, string>
    expect(exports['./tailwind-content']).toBe('./tailwind/content.cjs')
  })
})
