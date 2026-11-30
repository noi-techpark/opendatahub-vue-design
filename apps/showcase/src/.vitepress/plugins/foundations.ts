// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import { readFileSync, readdirSync, statSync } from 'node:fs'
import { createRequire } from 'node:module'
import type { Plugin } from 'vite'
// @ts-expect-error plain ESM helper shared with the coverage script
import { uiRoot } from '../../../scripts/lib/library.mjs'

const id = 'virtual:foundations'
const require = createRequire(import.meta.url)

// What a token is for. A token without an entry still shows up, with a dash.
const usage: Record<string, string> = {
  ink: 'Body text, headings, strong borders, active segments.',
  'ink-muted': 'Secondary text, descriptions, helper copy.',
  'ink-subtle': 'Placeholders and form-control borders.',
  'ink-disabled': 'Disabled text and controls.',
  surface: 'Page, card and control background.',
  'surface-sunken': 'Info bars, wells and the known-issues box.',
  'surface-muted': 'Hover fills, table headers, secondary buttons on hover.',
  line: 'Card and section dividers, input outlines.',
  'line-strong': 'Emphasised outlines: secondary buttons, selected cards.',
  primary: 'Primary button fill.',
  'primary-on': 'Text and icons on the primary fill.',
  accent: 'Brand green: accent button, active navigation underline, focus ring.',
  'accent-strong': 'Accent hover and pressed state.',
  'accent-on': 'Text and icons on the accent fill.',
  success: 'Success text and OPEN tag foreground.',
  'success-soft': 'Success tag and notice background.',
  warning: 'Warning text, UPON REQUEST tag foreground.',
  'warning-soft': 'Warning tag and notice background.',
  'warning-dot': 'Status dot for known issues.',
  danger: 'Errors, destructive actions, expiry warnings.',
  'danger-soft': 'Error and DEPRECATED background.',
  focus: 'Keyboard focus outline.',
  'map-pin': 'Disc of a map pin that has no kind, and of clusters.',
  'map-pin-dimmed': 'Disc of a map pin outside the selected kind.',
  'map-kind-1': 'Map kind 1: red.',
  'map-kind-2': 'Map kind 2: blue.',
  'map-kind-3': 'Map kind 3: green.',
  'map-kind-4': 'Map kind 4: orange.',
  'map-kind-5': 'Map kind 5: violet.',
  'map-kind-6': 'Map kind 6: teal.',
  'map-kind-7': 'Map kind 7: magenta.',
  'map-kind-8': 'Map kind 8: olive.',
  'chart-1': 'Series 1 of a chart: ink.',
  'chart-2': 'Series 2: the accent green.',
  'chart-3': 'Series 3: blue.',
  'chart-4': 'Series 4: orange.',
  'chart-5': 'Series 5: violet.',
  'chart-6': 'Series 6: teal.',
  'chart-7': 'Series 7: rose.',
  'chart-8': 'Series 8: ochre.',
  'band-1': 'State span tint 1 of a chart lane.',
  'band-ink-1': 'Text and edge on band tint 1.',
  'band-2': 'State span tint 2 of a chart lane.',
  'band-ink-2': 'Text and edge on band tint 2.',
  'band-3': 'State span tint 3 of a chart lane.',
  'band-ink-3': 'Text and edge on band tint 3.',
  'band-4': 'State span tint 4 of a chart lane.',
  'band-ink-4': 'Text and edge on band tint 4.',
  'band-5': 'State span tint 5 of a chart lane.',
  'band-ink-5': 'Text and edge on band tint 5.',
  'band-6': 'State span tint 6 of a chart lane.',
  'band-ink-6': 'Text and edge on band tint 6.',
  'band-7': 'State span tint 7 of a chart lane.',
  'band-ink-7': 'Text and edge on band tint 7.',
  'band-8': 'State span tint 8 of a chart lane.',
  'band-ink-8': 'Text and edge on band tint 8.',
}

const groups: [string, string[]][] = [
  ['Ink', ['ink', 'ink-muted', 'ink-subtle', 'ink-disabled']],
  ['Surface and line', ['surface', 'surface-sunken', 'surface-muted', 'line', 'line-strong']],
  ['Brand', ['primary', 'primary-on', 'accent', 'accent-strong', 'accent-on', 'focus']],
  ['Chart series', ['chart-1', 'chart-2', 'chart-3', 'chart-4', 'chart-5', 'chart-6', 'chart-7', 'chart-8']],
  ['Chart state bands', ['band-1', 'band-2', 'band-3', 'band-4', 'band-5', 'band-6', 'band-7', 'band-8', 'band-ink-1', 'band-ink-2', 'band-ink-3', 'band-ink-4', 'band-ink-5', 'band-ink-6', 'band-ink-7', 'band-ink-8']],
  ['Map pins', ['map-pin', 'map-pin-dimmed', 'map-kind-1', 'map-kind-2', 'map-kind-3', 'map-kind-4', 'map-kind-5', 'map-kind-6', 'map-kind-7', 'map-kind-8']],
  ['Status', ['success', 'success-soft', 'warning', 'warning-soft', 'warning-dot', 'danger', 'danger-soft']],
]

const hex = (rgb: number[]) => `#${rgb.map((c) => c.toString(16).padStart(2, '0')).join('')}`

function colors(preset: any) {
  const tokens = new Map<string, number[]>()
  const css = readFileSync(`${uiRoot}src/styles/tokens.css`, 'utf8')
  for (const m of css.matchAll(/--color-([\w-]+):\s*(\d+) (\d+) (\d+);/g)) tokens.set(m[1]!, [Number(m[2]), Number(m[3]), Number(m[4])])

  // Names come from the preset so the page shows the utility a developer actually types.
  const byVariable = new Map<string, string>()
  const walk = (node: any, path: string[]) => {
    for (const [key, value] of Object.entries(node)) {
      if (typeof value === 'string') {
        const variable = /var\(--color-([\w-]+)\)/.exec(value)?.[1]
        if (variable) byVariable.set(variable, [...path, ...(key === 'DEFAULT' ? [] : [key])].join('-'))
      } else if (value && typeof value === 'object') walk(value, [...path, key])
    }
  }
  const semantic = Object.fromEntries(
    Object.entries(preset.theme.extend.colors).filter(([, v]) => typeof v === 'string' ? v.includes('var(') : JSON.stringify(v).includes('var(')),
  )
  walk(semantic, [])

  const entry = (variable: string, rgb: number[]) => {
    const name = byVariable.get(variable) ?? variable
    return { name, variable: `--color-${variable}`, rgb: rgb.join(' '), hex: hex(rgb), usage: usage[name] ?? '' }
  }
  const all = [...tokens.entries()].map(([variable, rgb]) => entry(variable, rgb))
  const placed = new Set(groups.flatMap(([, names]) => names))
  const grouped = groups.map(([title, names]) => ({ title, tokens: names.map((n) => all.find((c) => c.name === n)).filter(Boolean) }))
  const rest = all.filter((c) => !placed.has(c.name))
  if (rest.length) grouped.push({ title: 'Other', tokens: rest })

  const legacy = Object.entries(preset.theme.extend.colors)
    .filter(([, v]) => !(typeof v === 'string' ? v.includes('var(') : JSON.stringify(v).includes('var(')))
    .flatMap(([key, value]) =>
      typeof value === 'string' ? [{ name: key, value }] : Object.entries(value as object).map(([shade, v]) => ({ name: `${key}-${shade}`, value: v as string })),
    )
  return { groups: grouped, legacy }
}

function typeRoles(preset: any) {
  return Object.entries(preset.theme.extend.fontSize).map(([role, value]) => {
    const [size, extra] = Array.isArray(value) ? value : [value, {}]
    return {
      role,
      size,
      lineHeight: extra.lineHeight ?? '',
      weight: extra.fontWeight ?? '',
      tracking: extra.letterSpacing ?? '',
    }
  })
}

function sourceFiles(dir: string): string[] {
  return readdirSync(dir).flatMap((entry) => {
    const path = `${dir}/${entry}`
    if (statSync(path).isDirectory()) return entry === 'node_modules' ? [] : sourceFiles(path)
    return /\.vue$/.test(entry) ? [path] : []
  })
}

function iconNames(): string[] {
  const names = new Set<string>()
  for (const file of sourceFiles(`${uiRoot}src`)) {
    for (const m of readFileSync(file, 'utf8').matchAll(/import\s*\{([^}]+)\}\s*from\s*'@lucide\/vue'/g)) {
      for (const n of m[1]!.split(',')) {
        const name = n.trim().split(/\s+as\s+/)[0]
        if (name) names.add(name)
      }
    }
  }
  return [...names].sort()
}

export function foundationsPlugin(): Plugin {
  return {
    name: 'showcase-foundations',
    resolveId: (source) => (source === id ? `\0${id}` : undefined),
    load(loaded) {
      if (loaded !== `\0${id}`) return
      const preset = require(`${uiRoot}tailwind/preset.cjs`)
      const icons = iconNames()
      return [
        `import { ${icons.join(', ')} } from '@lucide/vue'`,
        `export const colors = ${JSON.stringify(colors(preset))}`,
        `export const typeRoles = ${JSON.stringify(typeRoles(preset))}`,
        `export const fontFamily = ${JSON.stringify(preset.theme.extend.fontFamily.sans.join(', '))}`,
        `export const iconNames = ${JSON.stringify(icons)}`,
        `export const icons = { ${icons.join(', ')} }`,
      ].join('\n')
    },
  }
}
