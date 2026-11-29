// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { exportedComponents } from './library.mjs'

const ts = createRequire(import.meta.url)('typescript')

const viewportWidths = { mobile: 375, tablet: 768, desktop: 1280 }

export const humanize = (name) =>
  name.replace(/([a-z0-9])([A-Z])/g, '$1 $2').replace(/^./, (c) => c.toUpperCase()).replace(/ ([A-Z])(?=[a-z])/g, (_, c) => ` ${c.toLowerCase()}`)

const kebab = (name) => name.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase()

function dedent(text) {
  const lines = text.replace(/^\n/, '').replace(/\s+$/, '').split('\n')
  const indent = Math.min(...lines.filter((l) => l.trim()).map((l) => /^ */.exec(l)[0].length))
  return lines.map((l) => l.slice(indent)).join('\n')
}

const unwrap = (node) => {
  while (node && (ts.isParenthesizedExpression(node) || ts.isAsExpression(node) || ts.isSatisfiesExpression(node))) node = node.expression
  return node
}

const isString = (node) => node && (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node))

/** Plain JSON-like value of a literal node; undefined for anything that needs evaluating. */
function literal(node) {
  node = unwrap(node)
  if (!node) return undefined
  if (isString(node)) return node.text
  if (ts.isNumericLiteral(node)) return Number(node.text)
  if (node.kind === ts.SyntaxKind.TrueKeyword) return true
  if (node.kind === ts.SyntaxKind.FalseKeyword) return false
  if (ts.isArrayLiteralExpression(node)) return node.elements.map(literal)
  if (ts.isObjectLiteralExpression(node)) {
    const out = {}
    for (const p of node.properties) {
      if (!ts.isPropertyAssignment(p)) continue
      const key = ts.isIdentifier(p.name) || isString(p.name) ? p.name.text : undefined
      if (key !== undefined) out[key] = literal(p.initializer)
    }
    return out
  }
  return undefined
}

const merge = (a, b) => {
  if (!b || typeof b !== 'object' || Array.isArray(b)) return b ?? a
  const out = { ...(a && typeof a === 'object' ? a : {}) }
  for (const [k, v] of Object.entries(b)) out[k] = merge(out[k], v)
  return out
}

/**
 * Examples of one stories file: everything the showcase page needs without running the file.
 * Story objects that spread another story (`...Other`) inherit its members.
 */
export function readStories(file, libraryNames) {
  const source = readFileSync(file, 'utf8')
  const sf = ts.createSourceFile(file, source, ts.ScriptTarget.Latest, true)
  const text = (n, at = n) => {
    const column = sf.getLineAndCharacterOfPosition(at.getStart(sf)).character
    return n.getText(sf).split('\n').map((l, i) => (i && l.startsWith(' '.repeat(column)) ? l.slice(column) : l)).join('\n')
  }

  const imports = []
  const typeImports = []
  const declarations = new Map()
  const aliases = new Map()
  const storyObjects = new Map()
  let meta
  const stories = []

  for (const statement of sf.statements) {
    if (ts.isImportDeclaration(statement)) {
      const module = statement.moduleSpecifier.text
      const clause = statement.importClause
      if (clause?.isTypeOnly && module.startsWith('.') && clause.namedBindings && ts.isNamedImports(clause.namedBindings)) {
        typeImports.push(...clause.namedBindings.elements.map((el) => el.name.text))
        continue
      }
      if (!clause || clause.isTypeOnly || module.startsWith('@storybook') || module.startsWith('.')) continue
      const names = []
      if (clause.name) names.push({ local: clause.name.text, text: clause.name.text, default: true })
      if (clause.namedBindings && ts.isNamedImports(clause.namedBindings)) {
        for (const el of clause.namedBindings.elements) if (!el.isTypeOnly) names.push({ local: el.name.text, text: text(el), default: false })
      }
      imports.push({ module, names })
    } else if (ts.isVariableStatement(statement)) {
      const exported = statement.modifiers?.some((m) => m.kind === ts.SyntaxKind.ExportKeyword)
      for (const decl of statement.declarationList.declarations) {
        if (!ts.isIdentifier(decl.name)) continue
        if (!exported && decl.name.text === 'meta') meta = unwrap(decl.initializer)
        else if (!exported && /^\w+ as unknown as ConcreteComponent$/.test(decl.initializer?.getText(sf) ?? '')) aliases.set(decl.name.text, decl.initializer.getText(sf).split(' ')[0])
        else if (!exported) declarations.set(decl.name.text, { text: text(statement), at: statement.getStart(sf) })
        else {
          const object = unwrap(decl.initializer)
          storyObjects.set(decl.name.text, object)
          stories.push({ exportName: decl.name.text, object, statement })
        }
      }
    } else if (ts.isFunctionDeclaration(statement) && statement.name) {
      declarations.set(statement.name.text, { text: text(statement), at: statement.getStart(sf) })
    }
  }
  if (!meta) return []

  // Members of an object literal in source order, spreads of other stories expanded.
  const members = (obj, seen = new Set()) => {
    if (!obj || !ts.isObjectLiteralExpression(obj)) return []
    return obj.properties.flatMap((p) => {
      if (ts.isSpreadAssignment(p)) {
        const target = unwrap(p.expression)
        if (ts.isIdentifier(target) && storyObjects.has(target.text) && !seen.has(target.text)) return members(storyObjects.get(target.text), new Set([...seen, target.text]))
        return []
      }
      return [p]
    })
  }
  const property = (obj, name) => members(obj).reverse().find((p) => p.name && (ts.isIdentifier(p.name) || isString(p.name)) && p.name.text === name)
  const initializer = (prop) => (prop && ts.isPropertyAssignment(prop) ? unwrap(prop.initializer) : prop)
  const value = (obj, name) => literal(initializer(property(obj, name)))

  const functionNode = (fn) => {
    fn = unwrap(fn)
    return fn && (ts.isArrowFunction(fn) || ts.isFunctionExpression(fn) || ts.isMethodDeclaration(fn)) ? fn : undefined
  }
  const returned = (fn) => {
    const body = fn.body
    if (ts.isBlock(body)) {
      const last = body.statements[body.statements.length - 1]
      if (last && ts.isReturnStatement(last)) return { statements: body.statements.slice(0, -1), object: unwrap(last.expression) }
      return { statements: [...body.statements], object: undefined }
    }
    return { statements: [], object: unwrap(body) }
  }

  const metaArgs = initializer(property(meta, 'args'))
  const metaRender = functionNode(initializer(property(meta, 'render')))
  const component = initializer(property(meta, 'component'))
  const metaParameters = value(meta, 'parameters') ?? {}

  // Later object literals override earlier ones; null when a spread makes that impossible.
  const mergeArgs = (literals) => {
    const merged = new Map()
    for (const lit of literals) {
      if (!lit) continue
      if (!ts.isObjectLiteralExpression(lit)) return null
      for (const p of lit.properties) {
        if (ts.isShorthandPropertyAssignment(p)) merged.set(p.name.text, p.name.text)
        else if (ts.isPropertyAssignment(p) && (ts.isIdentifier(p.name) || ts.isStringLiteral(p.name))) merged.set(p.name.text, text(p.initializer, p))
        else return null
      }
    }
    return merged
  }

  const result = []
  for (const story of stories) {
    const parameters = merge(metaParameters, value(story.object, 'parameters') ?? {})
    const doc = story.statement.jsDoc?.at(-1)
    const caption = parameters.docs?.description?.story ?? (doc?.comment ? ts.getTextOfJSDocComment(doc.comment).replace(/(?<!\n)\n(?!\n)/g, ' ').trim() : '')
    const pinned = value(story.object, 'globals')?.viewport?.value ?? parameters.viewport?.defaultViewport
    const info = { exportName: story.exportName, name: value(story.object, 'name') ?? humanize(story.exportName), caption, parameters, pinnedWidth: viewportWidths[pinned] }

    const render = functionNode(initializer(property(story.object, 'render'))) ?? metaRender
    const { object } = render ? returned(render) : { object: undefined }
    const argsName = render?.parameters[0] && ts.isIdentifier(render.parameters[0].name) ? render.parameters[0].name.text : 'args'

    // Without a render function Storybook shows the component with the args as props.
    let template = render
      ? initializer(property(object, 'template'))
      : component && ts.isIdentifier(component) ? { text: `<${component.text} v-bind="args" />` } : undefined
    template = template && (isString(template) ? template.text : template.text)
    if (template === undefined) {
      result.push({ ...info, snippet: '' })
      continue
    }
    template = dedent(template)
    for (const [alias, target] of aliases) template = template.replace(new RegExp(`(</?)${alias}(?=[\\s>/])`, 'g'), `$1${target}`)

    const script = []
    const lines = []
    const locals = []
    const setup = functionNode(initializer(property(object, 'setup')))
    if (setup) {
      const parts = returned(setup)
      for (const s of parts.statements) lines.push(text(s))
      if (parts.object && ts.isObjectLiteralExpression(parts.object)) {
        for (const p of parts.object.properties) {
          if (!ts.isPropertyAssignment(p) || p.name.getText(sf) === 'args') continue
          locals.push(`const ${p.name.getText(sf)} = ${text(p.initializer)}`)
        }
      }
    }

    const body = [...lines, ...locals].join('\n')
    const merged = mergeArgs([metaArgs, initializer(property(story.object, 'args'))])
    const bareArgs = new RegExp(`\\b${argsName}\\b`, 'g')
    const onlyBind = (template.match(bareArgs) ?? []).length === (template.match(new RegExp(`v-bind="${argsName}"`, 'g')) ?? []).length
    const usedElsewhere = new RegExp(`\\b${argsName}\\b`).test(body)

    if (merged && onlyBind && !usedElsewhere) {
      const attrs = []
      const consts = []
      for (const [key, node] of merged) {
        if (node === 'undefined') continue
        const attr = kebab(key)
        if (/^'[^'"\n]*'$/.test(node)) attrs.push(`${attr}="${node.slice(1, -1)}"`)
        else if (node === 'true') attrs.push(attr)
        else if (node === 'false') attrs.push(`:${attr}="false"`)
        else if (node === key) attrs.push(`:${attr}="${key}"`)
        else if (/^[\w.]+$/.test(node)) attrs.push(`:${attr}="${node}"`)
        else if (!node.includes('\n') && !node.includes('"') && node.length < 50) attrs.push(`:${attr}="${node}"`)
        else {
          consts.push(`const ${key} = ${node}`)
          attrs.push(`:${attr}="${key}"`)
        }
      }
      template = template.replace(new RegExp(`(<[\\w-]+)([^<>]*?) ?v-bind="${argsName}"([^<>]*?)(/?>)`, 'g'), (match, tag, rest, after, close, offset) => {
        const lineStart = template.lastIndexOf('\n', offset) + 1
        const before = template.slice(lineStart, offset)
        const pad = /^\s*/.exec(before)[0]
        const split = (s) => s.match(/[^\s"'=]+(?:="[^"]*"|='[^']*')?/g) ?? []
        const all = [...split(rest), ...attrs, ...split(after)]
        const inline = `${tag} ${all.join(' ')}${close === '/>' ? ' />' : '>'}`
        if (before.length + inline.length <= 100) return inline
        // A tag that shares its line with a wrapper moves to a line of its own.
        const inner = before.trim() ? `${pad}  ` : pad
        const open = `${tag}\n${all.map((a) => `${inner}  ${a}`).join('\n')}\n${inner}${close}`
        const tail = template.slice(offset + match.length).split('\n')[0].trim()
        return `${before.trim() ? `\n${inner}` : ''}${open}${tail ? `\n${pad}` : ''}`
      })
      script.push(...consts)
    } else if (new RegExp(`\\b${argsName}\\b`).test(`${template}\n${body}`)) {
      const entries = merged ? [...merged].map(([k, v]) => `  ${k}: ${v},`) : []
      script.push(`const ${argsName} = {\n${entries.join('\n')}\n}`)
    }
    script.push(...lines, ...locals)

    // Only the imports and sample data the snippet references.
    let haystack = `${template}\n${script.join('\n')}`
    let picked = []
    const seen = new Set()
    for (let grew = true; grew; ) {
      grew = false
      for (const [name, { text: statement, at }] of declarations) {
        if (!seen.has(name) && new RegExp(`\\b${name}\\b`).test(haystack)) {
          seen.add(name)
          picked.push({ statement, at, name })
          haystack += `\n${statement}`
          grew = true
        }
      }
    }
    const importLines = []
    const used = [...new Set([...haystack.matchAll(/<([A-Z]\w*)/g)].map((m) => m[1]))].filter((n) => libraryNames.has(n))
    // A component imports from the entry that exports it; the types a stories file imports belong to its sibling component.
    const owners = exportedComponents()
    const specifierOf = (name) => owners.find((c) => c.name === name)?.specifier ?? 'opendatahub-vue-design'
    const bySpecifier = new Map()
    for (const name of used) bySpecifier.set(specifierOf(name), [...(bySpecifier.get(specifierOf(name)) ?? []), name])
    for (const [specifier, names] of bySpecifier) importLines.push(`import { ${names.join(', ')} } from '${specifier}'`)
    const types = typeImports.filter((n) => new RegExp(`\\b${n}\\b`).test(haystack))
    const sibling = owners.find((c) => c.file === file.replace(/\.stories\.ts$/, '.vue'))
    if (types.length) importLines.push(`import type { ${types.join(', ')} } from '${sibling?.specifier ?? 'opendatahub-vue-design'}'`)
    for (const { module, names } of imports) {
      const wanted = names.filter((n) => new RegExp(`\\b${n.local}\\b`).test(haystack) && !libraryNames.has(n.local))
      if (!wanted.length) continue
      const def = wanted.find((n) => n.default)
      const named = wanted.filter((n) => !n.default).map((n) => n.text)
      importLines.push(`import ${[def?.text, named.length ? `{ ${named.join(', ')} }` : ''].filter(Boolean).join(', ')} from '${module}'`)
    }

    // A setup property such as `groups: groups.map(...)` shadows the module-level sample data it is built from.
    const taken = new Set(script.map((l) => /^const (\w+)/.exec(l)?.[1]).filter(Boolean))
    picked = picked.sort((a, b) => a.at - b.at)
    for (const name of [...seen].filter((n) => taken.has(n))) {
      const renamed = `${name}Source`
      const word = new RegExp(`\\b${name}\\b`, 'g')
      for (const item of picked) item.statement = item.statement.replace(new RegExp(`^(const|let) ${name}\\b`), `$1 ${renamed}`)
      for (let i = 0; i < script.length; i++) {
        if (new RegExp(`^const ${name}\\b`).test(script[i])) script[i] = script[i].replace(/^(const \w+ = )([\s\S]*)$/, (_, head, expr) => head + expr.replace(word, renamed))
      }
    }

    const data = [...picked.map((p) => p.statement), ...script].join('\n\n').replace(/\n\n(?=const )/g, '\n')
    const parts = [importLines.join('\n'), data].filter(Boolean)
    const snippet = parts.length
      ? `<script setup lang="ts">\n${parts.join('\n\n')}\n</script>\n\n<template>\n${template.split('\n').map((l) => (l ? `  ${l}` : l)).join('\n')}\n</template>`
      : template
    result.push({ ...info, snippet })
  }
  return result
}
