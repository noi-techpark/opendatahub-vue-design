// @vitest-environment node
// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { describe, expect, it } from 'vitest'

const require = createRequire(import.meta.url)
const preset = require('../../tailwind/preset.cjs') as {
  theme: { extend: Record<string, Record<string, unknown>> }
  plugins: Array<{ handler: (api: Record<string, (...args: never[]) => unknown>) => void }>
}
const theme = preset.theme.extend
const css = readFileSync(new URL('./tailwind4.css', import.meta.url), 'utf8')
const block = /@theme inline reference \{([^}]*)\}/.exec(css)![1]!
const tokens = readFileSync(new URL('./tokens.css', import.meta.url), 'utf8')

// Kept in the preset for the older apps only; a Tailwind 4 app has its own.
const legacy = new Set(['green', 'gray', 'hint-calm', 'hint-calm-secondary', 'hint-info', 'hint-info-secondary', 'hint-warning', 'hint-warning-secondary', 'hint-error', 'hint-error-secondary', 'error', 'reference'])

function colorsOf(tree: Record<string, unknown>, prefix = ''): Array<[string, string]> {
  return Object.entries(tree).flatMap(([key, value]) => {
    const name = key === 'DEFAULT' ? prefix : prefix ? `${prefix}-${key}` : key
    return typeof value === 'string' ? [[name, value] as [string, string]] : colorsOf(value as Record<string, unknown>, name)
  })
}

const declared = (name: string) => new RegExp(`^\\s*${name.replace(/[.\\]/g, (c) => `\\\\?\\${c}`)}:\\s*([^;]+);`, 'm').exec(block)?.[1]

describe('tailwind4.css', () => {
  it('declares every colour of the preset on the same token, legacy scales aside', () => {
    const colors = colorsOf(Object.fromEntries(Object.entries(theme.colors!).filter(([key]) => !legacy.has(key))))
    expect(colors.length).toBeGreaterThan(40)
    for (const [name, value] of colors) {
      const token = /--color-([\w-]+)/.exec(value)![1]
      expect(declared(`--color-${name}`), name).toBe(`rgb(var(--color-${token}))`)
      expect(tokens, token).toContain(`--color-${token}:`)
    }
  })

  it('declares every colour token of tokens.css, not only those the preset names', () => {
    const names = [...new Set([...tokens.matchAll(/^\s*--color-([\w-]+):/gm)].map((match) => match[1]!))]
    expect(names).toContain('syntax-comment')
    for (const name of names) expect(block, name).toContain(`rgb(var(--color-${name}))`)
  })

  it('declares every text role with its size, line height, spacing and weight', () => {
    for (const [name, value] of Object.entries(theme.fontSize!)) {
      const [size, extra = {}] = (Array.isArray(value) ? value : [value]) as [string, Record<string, string>?]
      expect(declared(`--text-${name}`), name).toBe(size)
      if (extra.lineHeight) expect(declared(`--text-${name}--line-height`), name).toBe(extra.lineHeight)
      if (extra.letterSpacing) expect(declared(`--text-${name}--letter-spacing`), name).toBe(extra.letterSpacing)
      if (extra.fontWeight) expect(declared(`--text-${name}--font-weight`), name).toBe(extra.fontWeight)
    }
  })

  it('declares the radii, widths, touch sizes and the title font', () => {
    const pairs: Array<[string, Record<string, unknown>]> = [
      ['radius', theme.borderRadius!],
      ['container', theme.maxWidth!],
      ['min-height', theme.minHeight!],
      ['min-width', theme.minWidth!],
      ['border-width', theme.borderWidth!],
    ]
    for (const [namespace, values] of pairs) for (const [name, value] of Object.entries(values)) expect(declared(`--${namespace}-${name}`), `${namespace}-${name}`).toBe(String(value))
    expect(declared('--font-title')).toBe((theme.fontFamily!.title as string[]).map((font) => (font.includes(' ') ? `'${font.replaceAll('"', '')}'` : font)).join(', '))
  })

  it('declares every animation of the preset with its keyframes', () => {
    const keyframes = theme.keyframes as Record<string, Record<string, { height: string }>>
    for (const [name, value] of Object.entries(theme.animation!)) {
      expect(css, name).toContain(`--animate-${name}: ${String(value)};`)
      const frames = new RegExp(`@keyframes ${name} \\{\\s*from \\{\\s*height: ([^;]+);\\s*\\}\\s*to \\{\\s*height: ([^;]+);`).exec(css)
      expect(frames?.slice(1), name).toEqual([keyframes[name]!.from!.height, keyframes[name]!.to!.height])
    }
  })

  it('covers every part of the preset: its theme keys, its one variant and its one base rule', () => {
    expect(Object.keys(theme).sort()).toEqual(['animation', 'borderRadius', 'borderWidth', 'colors', 'fontFamily', 'fontSize', 'keyframes', 'maxWidth', 'minHeight', 'minWidth'])
    expect(Object.keys(theme.fontFamily!).sort()).toEqual(['mono', 'sans', 'title'])
    const variants: string[] = []
    const bases: Array<Record<string, Record<string, string>>> = []
    for (const plugin of preset.plugins) plugin.handler({ addVariant: (name: string) => variants.push(name), addBase: (base: Record<string, Record<string, string>>) => bases.push(base) })
    // Tailwind 4 has `pointer-coarse` built in, with the same media query.
    expect(variants).toEqual(['pointer-coarse'])
    expect(bases).toHaveLength(1)
    const [[selector, rule]] = Object.entries(bases[0]!) as [[string, Record<string, string>]]
    const block = new RegExp(`${selector.replace(/[[\]()]/g, (c) => `\\${c}`)}\\s*\\{([^}]*)\\}`).exec(css)?.[1]
    for (const [property, value] of Object.entries(rule)) expect(block, selector).toContain(`${property.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`)}: ${value};`)
  })
})
