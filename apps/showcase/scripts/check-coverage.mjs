// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import { existsSync, readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { fileURLToPath } from 'node:url'
import { eventsWithDocs, exportedComponents, frontmatter, groupOf, hasPage, listField, pageFile, pageSlugs, kebab, pascal, storiesFileOf, uiRoot } from './lib/library.mjs'
import { readStories } from './lib/stories.mjs'

const components = exportedComponents()
const missing = components.filter(({ name }) => !hasPage(name))
const incomplete = []
const noStories = []
const library = new Set(components.map(({ name }) => name))
for (const { name, file } of components) {
  if (!groupOf(file)) incomplete.push(`${name}: not under components/<role>/ or domain/<area>/`)
  const stories = storiesFileOf(file)
  if (!existsSync(stories)) noStories.push(`${name} -> ${stories.replace(uiRoot, 'packages/ui/')}`)
  else if (!readStories(stories, library).length) incomplete.push(`${name}: ${stories.replace(uiRoot, 'packages/ui/')} exports no story`)
  if (!hasPage(name)) continue
  const data = frontmatter(readFileSync(pageFile(name), 'utf8'))
  if (!data.description) incomplete.push(`${name}: frontmatter lacks description`)
  const content = readFileSync(pageFile(name), 'utf8')
  if (/^```vue demo/m.test(content)) incomplete.push(`${name}: hand-made demo fence; examples come from the stories`)
  if (existsSync(stories)) {
    const exported = readStories(stories, library).map((s) => s.exportName)
    for (const story of [...listField(data.stories), ...listField(data.exclude)]) {
      if (!exported.includes(story)) incomplete.push(`${name}: frontmatter names story "${story}", which the stories file does not export`)
    }
  }
}
// Props, events and slots without a JSDoc line leave an empty cell in the generated API tables.
const { createChecker } = createRequire(import.meta.url)('vue-component-meta')
const checker = createChecker(fileURLToPath(new URL('../tsconfig.meta.json', import.meta.url)), { forceUseTs: true })
const undocumented = []
let items = 0
let gaps = 0
for (const { name, file } of components) {
  const meta = checker.getComponentMeta(file)
  const props = meta.props.filter((p) => !p.global)
  const events = eventsWithDocs(file, meta)
  const lacking = [
    ...props.filter((p) => !p.description?.trim()).map((p) => `prop ${p.name}`),
    ...events.filter((e) => !e.description).map((e) => `event ${e.name}`),
    ...meta.slots.filter((slot) => !slot.description?.trim()).map((slot) => `slot ${slot.name}`),
  ]
  items += props.length + events.length + meta.slots.length
  gaps += lacking.length
  if (lacking.length) undocumented.push(`${name}: ${lacking.join(', ')}`)
}

const exported = new Set(components.map(({ name }) => kebab(name)))
const orphans = pageSlugs().filter((slug) => !exported.has(slug))

console.log(`${components.length} exported components, ${components.length - missing.length} with a page, ${components.length - noStories.length} with stories.`)
if (missing.length) {
  console.error(`\nNo showcase page (create apps/showcase/src/components/<kebab-name>.md):`)
  for (const { name } of missing) console.error(`  ${name} -> ${kebab(name)}.md`)
}
if (noStories.length) console.error(`\nNo stories file (every component's examples are its stories):\n  ${noStories.join('\n  ')}`)
if (incomplete.length) console.error(`\nIncomplete pages:\n  ${incomplete.join('\n  ')}`)
if (orphans.length) console.error(`\nPages without an exported component:\n  ${orphans.map(pascal).join('\n  ')}`)
console.log(`${items} props, events and slots, ${items - gaps} documented.`)
if (undocumented.length) console.error(`\nMissing JSDoc:\n  ${undocumented.join('\n  ')}`)

if (missing.length || noStories.length || incomplete.length || orphans.length || undocumented.length) process.exit(1)
