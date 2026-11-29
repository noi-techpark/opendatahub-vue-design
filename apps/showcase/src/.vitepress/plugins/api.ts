// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { createChecker } from 'vue-component-meta'
import type { Plugin } from 'vite'
// @ts-expect-error plain ESM helper shared with the coverage script
import { entryPoints, eventsWithDocs, exportedComponents, frontmatter, kebab, pagesDir, pascal, uiRoot } from '../../../scripts/lib/library.mjs'
import { examplesMarkdown, pageStories } from './stories'

const tsconfig = fileURLToPath(new URL('../../../tsconfig.meta.json', import.meta.url))

type Checker = ReturnType<typeof createChecker>
let checker: Checker | undefined

const cell = (text: string) => text.replace(/\|/g, '\\|').replace(/\r?\n/g, ' ')
const code = (text: string) => `\`${cell(text).replace(/`/g, "'")}\``
const prose = (text: string) => cell(text).replace(/\{\{/g, '{ {')

const table = (head: string[], rows: string[][]) =>
  [`| ${head.join(' | ')} |`, `| ${head.map(() => '---').join(' | ')} |`, ...rows.map((r) => `| ${r.join(' | ')} |`)].join('\n')

// Declarations of the types a component exports through an entry point, so the page shows their shape.
function exportedTypes(file: string): string[] {
  const names: string[] = []
  for (const { file: entry } of entryPoints() as { file: string }[]) {
    const index = readFileSync(entry, 'utf8')
    for (const match of index.matchAll(/export type \{([^}]+)\} from '([^']+\.vue)'/g)) {
      if (new URL(match[2]!, `file://${entry}`).pathname === file) names.push(...match[1]!.split(',').map((n) => n.trim()).filter(Boolean))
    }
  }
  const source = readFileSync(file, 'utf8')
  const blocks: string[] = []
  for (const name of names) {
    const start = source.search(new RegExp(`^export (interface|type) ${name}\\b`, 'm'))
    if (start < 0) continue
    const lines = source.slice(start).split('\n')
    const out: string[] = []
    let depth = 0
    for (const [i, line] of lines.entries()) {
      out.push(line)
      depth += (line.match(/[{(]/g) ?? []).length - (line.match(/[})]/g) ?? []).length
      const next = (lines[i + 1] ?? '').trim()
      if (depth <= 0 && !/^[|&]/.test(next) && !/[|&=]$/.test(line.trim())) break
    }
    blocks.push(out.join('\n').replace(/^export /, ''))
  }
  return blocks
}

// Named unions show their members instead of the alias, which is what a reader looks up.
function displayType(prop: { type: string; schema: unknown; required: boolean }): string {
  const schema = prop.schema as { kind?: string; schema?: unknown[] } | string
  if (typeof schema === 'object' && schema.kind === 'enum' && schema.schema?.every((m) => typeof m === 'string')) {
    const members = (schema.schema as string[]).filter((m) => m !== 'undefined')
    if (members.length) return members.join(' | ')
  }
  return prop.required ? prop.type : prop.type.replace(/ \| undefined$/, '')
}

export function apiMarkdown(name: string): string {
  const component = exportedComponents().find((c: { name: string }) => c.name === name)
  if (!component) return ''
  checker ??= createChecker(tsconfig, {
    forceUseTs: true,
    printer: { newLine: 1 },
    schema: { ignore: ['MouseEvent', 'KeyboardEvent', 'Event', 'HTMLElement', 'VNode', 'Component', 'Ref'] },
  })
  const meta = checker.getComponentMeta(component.file)

  const props = meta.props.filter((p) => !p.global)
  const out: string[] = ['## API', '']

  out.push('### Props', '')
  if (props.length === 0) out.push('No props.', '')
  else {
    out.push(
      table(
        ['Prop', 'Type', 'Default', 'Description'],
        props.map((p) => [
          `${code(p.name)}${p.required ? ' <span class="required">required</span>' : ''}`,
          code(displayType(p)),
          p.default ? code(p.default) : '—',
          prose(p.description) || '—',
        ]),
      ),
      '',
    )
  }

  out.push('### Events', '')
  const events = eventsWithDocs(component.file, meta) as typeof meta.events
  if (events.length === 0) out.push('No events.', '')
  else {
    out.push(
      table(
        ['Event', 'Payload', 'Description'],
        events.map((e) => [code(e.name), e.type && e.type !== '[]' ? code(e.type) : '—', prose(e.description) || '—']),
      ),
      '',
    )
  }

  out.push('### Slots', '')
  if (meta.slots.length === 0) out.push('No slots.', '')
  else {
    out.push(
      table(
        ['Slot', 'Scope', 'Description'],
        meta.slots.map((s) => [code(s.name), s.type && s.type !== '{}' && s.type !== 'any' ? code(s.type) : '—', prose(s.description) || '—']),
      ),
      '',
    )
  }

  const types = exportedTypes(component.file)
  if (types.length) {
    out.push('### Types', '', `Exported from \`${component.specifier}\`.`, '')
    for (const block of types) out.push('```ts', block, '```', '')
  }
  return out.join('\n')
}

// Every page under components/ gets its heading, import line, examples and API tables from the
// library sources; the markdown file only holds what a human writes. The examples go before the
// first `##` section of the page, so the purpose text stays above them.
export function apiPlugin(): Plugin {
  return {
    name: 'showcase-api',
    enforce: 'pre',
    transform(source, id) {
      const file = id.split('?')[0]!
      if (!file.startsWith(pagesDir) || !file.endsWith('.md') || file.endsWith('/index.md')) return
      const slug = file.slice(pagesDir.length, -3)
      const data = frontmatter(source)
      const name = data.component || pascal(slug)
      const end = /^---\r?\n[\s\S]*?\r?\n---\r?\n/.exec(source)
      const body = source.slice(end ? end[0].length : 0)
      // The outline column would leave a 1280px frame about 45% of its size; examples get the width instead.
      const head = (end ? end[0] : '---\n---\n').replace(/\r?\n---\r?\n$/, (tail) => (/^aside:/m.test(source) ? tail : `\naside: false${tail}`))
      const { file: storiesFile, stories } = pageStories(slug, data)
      this.addWatchFile(storiesFile)
      const intro = [
        `# ${name}`,
        '',
        data.description ?? '',
        '',
        '```ts',
        `import { ${name} } from '${(exportedComponents() as { name: string; specifier: string }[]).find((c) => c.name === name)?.specifier ?? 'opendatahub-vue-design'}'`,
        '```',
        '',
      ].join('\n')
      const section = body.search(/^## /m)
      const prose = section < 0 ? body : body.slice(0, section)
      const rest = section < 0 ? '' : body.slice(section)
      return `${head}\n${intro}${prose}\n${examplesMarkdown(slug, stories)}\n${rest}\n\n${apiMarkdown(name)}\n`
    },
  }
}

export { kebab }
