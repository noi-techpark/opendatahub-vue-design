// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

// Usage: node scripts/scaffold.mjs <ComponentName>... | --missing | --all  [--force] [--notes file.json]
// Writes src/components/<kebab-name>.md with prose only. Examples come from the component's stories
// and the props, events and slots tables from its source, both at build time. Accessibility and
// responsive notes are starting points taken from the source; the author rewrites them.

import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { exportedComponents, hasPage, pageFile, storiesFileOf, uiRoot } from './lib/library.mjs'

const args = process.argv.slice(2)
const force = args.includes('--force')
const notesIndex = args.indexOf('--notes')
const notes = notesIndex >= 0 ? JSON.parse(readFileSync(args[notesIndex + 1], 'utf8')) : {}
const named = args.filter((a, i) => !a.startsWith('--') && (notesIndex < 0 || i !== notesIndex + 1))

const all = exportedComponents()
const targets = args.includes('--all') ? all.map((c) => c.name) : args.includes('--missing') ? all.filter((c) => !hasPage(c.name)).map((c) => c.name) : named

// Facts the source states outright; the author extends them in the written page.
function facts(file) {
  const source = readFileSync(file, 'utf8')
  const a11y = []
  const reka = [...new Set([...source.matchAll(/import\s*\{([^}]+)\}\s*from\s*'reka-ui'/g)].flatMap((m) => m[1].split(',').map((s) => s.trim().replace(/(Root|Content|Item|Trigger|Portal|Overlay|Close|Title|Description|List|Header|Separator|Thumb)$/, '')).filter(Boolean)))]
  if (reka.length) a11y.push(`Built on the Reka UI ${reka.join(', ')} primitive${reka.length > 1 ? 's' : ''}, which provide${reka.length > 1 ? '' : 's'} the ARIA roles, focus handling and keyboard support.`)
  const roles = [...new Set([...source.matchAll(/(?<![:\w-])role="(\w+)"/g)].map((m) => m[1]))]
  if (roles.length) a11y.push(`Exposes ${roles.map((r) => `\`role="${r}"\``).join(', ')}.`)
  const has = (name) => new RegExp(`${name}=`).test(source)
  if (has('aria-current')) a11y.push('Marks the current item with `aria-current`.')
  if (has('aria-expanded')) a11y.push('Exposes its open state with `aria-expanded`.')
  if (has('aria-pressed') || has('aria-checked')) a11y.push('Exposes its on/off state with `aria-pressed` or `aria-checked`.')
  if (has('aria-invalid') || has('aria-describedby')) a11y.push('Links hints and errors to the control with `aria-describedby` and `aria-invalid`.')
  if (has('aria-live')) a11y.push('Announces changes through an `aria-live` region.')
  if (has('aria-busy')) a11y.push('Sets `aria-busy` while loading.')
  const responsive = []
  const queries = [...new Set([...source.matchAll(/useMediaQuery\('([^']+)'\)/g)].map((m) => m[1]))]
  if (queries.length) responsive.push(`Chooses its layout in script on \`${queries.join('`, `')}\`, so only one layout is in the DOM at a time.`)
  const widths = { sm: 640, md: 768, lg: 1024, xl: 1280 }
  const points = [...new Set([...source.matchAll(/(?:^|[\s"'`\[])(?:[\w-]+:)*(sm|md|lg|xl):/gm)].map((m) => m[1]))]
  if (points.length) responsive.push(`Utility classes change the layout at ${points.map((p) => `\`${p}\` (${widths[p]}px)`).join(', ')}.`)
  return { a11y, responsive }
}

let failed = false
for (const name of targets) {
  const component = all.find((c) => c.name === name)
  if (!component) {
    console.error(`${name}: not exported from index.ts`)
    failed = true
    continue
  }
  const out = pageFile(name)
  if (existsSync(out) && !force) {
    console.log(`${name}: page exists, skipped (--force overwrites)`)
    continue
  }
  const note = notes[name] ?? {}
  const found = facts(component.file)
  const bullets = (note.a11y ?? found.a11y).map((l) => `- ${l}`).join('\n')
  const responsive = note.responsive ?? found.responsive.join(' ')
  const page = [
    '---',
    `description: ${note.description ? `'${note.description.replace(/'/g, "''")}'` : ''}`,
    '---',
    '',
    '<!--\nSPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>\n\nSPDX-License-Identifier: CC0-1.0\n-->',
    '',
    note.purpose ?? '',
    '',
    bullets ? `## Accessibility\n\n${bullets}` : '## Accessibility\n\n',
    '',
    `## Responsive\n\n${responsive || 'No layout change.'}`,
    '',
  ]
    .join('\n')
    .replace(/\n{3,}/g, '\n\n')
  writeFileSync(out, page)
  const stories = storiesFileOf(component.file)
  console.log(`${name}: wrote ${out.replace(uiRoot, '')}${existsSync(stories) ? '' : `; no stories file yet, create ${stories.replace(uiRoot, 'packages/ui/')} (the page needs it)`}`)
}
process.exit(failed ? 1 : 0)
