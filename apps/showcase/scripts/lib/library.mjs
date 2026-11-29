// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { createRequire } from 'node:module'
import { relative } from 'node:path'
import { fileURLToPath } from 'node:url'

const ts = createRequire(import.meta.url)('typescript')

export const uiRoot = fileURLToPath(new URL('../../../../packages/ui/', import.meta.url))
export const pagesDir = fileURLToPath(new URL('../../src/components/', import.meta.url))

/**
 * Public entry files: `src/index.ts` is the package root, `src/<name>.ts` a subpath export
 * (`opendatahub-vue-design/<name>`) when package.json lists `./<name>` under `exports`.
 */
export function entryPoints() {
  const { exports } = JSON.parse(readFileSync(`${uiRoot}package.json`, 'utf8'))
  const entries = [{ file: `${uiRoot}src/index.ts`, specifier: 'opendatahub-vue-design' }]
  for (const key of Object.keys(exports)) {
    const name = /^\.\/(\w+)$/.exec(key)?.[1]
    if (name && existsSync(`${uiRoot}src/${name}.ts`)) entries.push({ file: `${uiRoot}src/${name}.ts`, specifier: `opendatahub-vue-design/${name}` })
  }
  return entries
}

/** Components the entry points export, in entry order, with the module specifier they are imported from. */
export function exportedComponents() {
  const found = []
  for (const { file: entry, specifier } of entryPoints()) {
    const source = readFileSync(entry, 'utf8')
    for (const match of source.matchAll(/export\s*\{\s*default as (\w+)\s*\}\s*from\s*'([^']+\.vue)'/g)) {
      found.push({ name: match[1], file: new URL(match[2], `file://${entry}`).pathname, specifier })
    }
  }
  return found
}

/**
 * The sidebar group of a component comes from its folder: `components/<role>/…` is a role such
 * as "Data display", `domain/<area>/…` an area such as "Domain: Catalog". Returns undefined for a
 * file outside both, which the coverage check reports.
 */
export function groupOf(file) {
  const [top, area] = relative(`${uiRoot}src`, file).split('/')
  if (!area || (top !== 'components' && top !== 'domain')) return undefined
  const label = area.replace(/-/g, ' ').replace(/^./, (c) => c.toUpperCase())
  return top === 'domain' ? `Domain: ${label}` : label
}

/** Role groups first, then domain areas, each alphabetical. */
export function compareGroups(a, b) {
  const domain = (group) => group.startsWith('Domain: ')
  return Number(domain(a)) - Number(domain(b)) || a.localeCompare(b)
}

export const kebab = (name) => name.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase()
export const pascal = (slug) => slug.replace(/(^|-)(\w)/g, (_, __, c) => c.toUpperCase())

/** The stories file that sits beside a component. */
export const storiesFileOf = (componentFile) => componentFile.replace(/\.vue$/, '.stories.ts')

/** A frontmatter list written as `[A, B]` or `A, B`. */
export const listField = (raw) =>
  (raw ?? '')
    .replace(/^\[|\]$/g, '')
    .split(',')
    .map((item) => item.trim().replace(/^['"]|['"]$/g, ''))
    .filter(Boolean)

export function pageFile(name) {
  return `${pagesDir}${kebab(name)}.md`
}

export function hasPage(name) {
  return existsSync(pageFile(name))
}

/** Flat `key: value` frontmatter; enough for the few scalar fields the pages use. */
export function frontmatter(source) {
  const match = /^---\r?\n([\s\S]*?)\r?\n---/.exec(source)
  const data = {}
  if (!match) return data
  for (const line of match[1].split(/\r?\n/)) {
    const pair = /^([\w-]+):\s*(.*)$/.exec(line)
    if (!pair) continue
    const raw = pair[2].trim()
    data[pair[1]] = raw.startsWith("'") && raw.endsWith("'") ? raw.slice(1, -1).replace(/''/g, "'") : raw.replace(/^"(.*)"$/, '$1')
  }
  return data
}

/** Name, description and folder-derived group of a page; the frontmatter `component` overrides the name taken from the slug. */
export function pageInfo(slug) {
  const data = frontmatter(readFileSync(`${pagesDir}${slug}.md`, 'utf8'))
  const name = data.component || pascal(slug)
  const component = exportedComponents().find((c) => c.name === name)
  return { slug, name, description: data.description ?? '', group: (component && groupOf(component.file)) ?? 'Other' }
}

export function pageSlugs() {
  return readdirSync(pagesDir)
    .filter((f) => f.endsWith('.md') && f !== 'index.md')
    .map((f) => f.slice(0, -3))
}

/**
 * JSDoc of the members of `defineEmits<{ … }>()`. vue-component-meta loses it when Vue folds the
 * emits type into overloads, so the sources are read directly.
 */
export function emitDocs(file) {
  const docs = new Map()
  const script = /<script\b[^>]*\bsetup\b[^>]*>([\s\S]*?)<\/script>/.exec(readFileSync(file, 'utf8'))?.[1]
  if (!script) return docs
  const sf = ts.createSourceFile('script.ts', script, ts.ScriptTarget.Latest, true)
  const visit = (node) => {
    if (ts.isCallExpression(node) && ts.isIdentifier(node.expression) && node.expression.text === 'defineEmits') {
      const literal = node.typeArguments?.[0]
      if (literal && ts.isTypeLiteralNode(literal)) {
        for (const member of literal.members) {
          let name
          if (ts.isPropertySignature(member)) name = member.name.text ?? member.name.getText(sf).replace(/^['"]|['"]$/g, '')
          else if (ts.isCallSignatureDeclaration(member)) {
            const type = member.parameters[0]?.type
            if (type && ts.isLiteralTypeNode(type) && ts.isStringLiteral(type.literal)) name = type.literal.text
          }
          const doc = member.jsDoc?.[0]
          if (name && doc?.comment) docs.set(name, ts.getTextOfJSDocComment(doc.comment).replace(/\s*\n\s*/g, ' ').trim())
        }
      }
    }
    ts.forEachChild(node, visit)
  }
  visit(sf)
  return docs
}

/** Events with their description: JSDoc on the emit, or for a `v-model` update the documentation of the model prop. */
export function eventsWithDocs(file, meta) {
  const docs = emitDocs(file)
  return meta.events.map((event) => {
    let description = event.description?.trim() || docs.get(event.name) || ''
    const model = /^update:(.+)$/.exec(event.name)?.[1]
    if (!description && model) {
      const prop = meta.props.find((p) => p.name === model)
      if (prop?.description?.trim()) description = `v-model: ${prop.description.trim()}`
    }
    return { ...event, description }
  })
}
