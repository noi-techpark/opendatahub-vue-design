// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import { existsSync, readdirSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import type MarkdownIt from 'markdown-it'
import type { Plugin } from 'vite'
// @ts-expect-error plain ESM helpers shared with the coverage script
import { exportedComponents, listField, pageInfo, pageSlugs, storiesFileOf, uiRoot } from '../../../scripts/lib/library.mjs'
// @ts-expect-error plain ESM helper
import { readStories } from '../../../scripts/lib/stories.mjs'

const registryId = 'virtual:stories'
const foundationsDir = fileURLToPath(new URL('../../foundations/', import.meta.url))
const previewFile = `${uiRoot}.storybook/preview.ts`

interface ReadStory {
  exportName: string
  name: string
  caption: string
  snippet: string
  parameters: { showcase?: { viewports?: number[]; height?: number } }
  pinnedWidth?: number
}

const libraryNames = () => new Set<string>(exportedComponents().map((c: { name: string }) => c.name))

export function storiesFileOfPage(slug: string): string {
  const { name } = pageInfo(slug) as { name: string }
  const component = exportedComponents().find((c: { name: string }) => c.name === name)
  return component ? storiesFileOf(component.file) : ''
}

/** Stories a page shows: the frontmatter `stories` list in its order, else every story minus `exclude`. */
export function pageStories(slug: string, data: Record<string, string>): { file: string; stories: ReadStory[] } {
  const file = storiesFileOfPage(slug)
  if (!file || !existsSync(file)) throw new Error(`${slug}: no ${file || 'stories file'}; every component needs stories, they are its examples`)
  const all = readStories(file, libraryNames()) as ReadStory[]
  const wanted = listField(data.stories) as string[]
  const excluded = listField(data.exclude) as string[]
  for (const name of [...wanted, ...excluded]) {
    if (!all.some((s) => s.exportName === name)) throw new Error(`${slug}: frontmatter names story "${name}", which ${file} does not export`)
  }
  const stories = wanted.length ? wanted.map((name) => all.find((s) => s.exportName === name)!) : all.filter((s) => !excluded.includes(s.exportName))
  return { file, stories }
}

/** The "Examples" section: one heading, caption and live frame per story. */
export function examplesMarkdown(slug: string, stories: ReadStory[]): string {
  const out = ['## Examples', '']
  for (const story of stories) {
    const show = story.parameters.showcase ?? {}
    const viewports = show.viewports ?? (story.pinnedWidth ? [story.pinnedWidth] : [])
    const options = [`id=${slug}/${story.exportName}`, viewports.length && `viewports=${viewports.join(',')}`, show.height && `height=${show.height}`]
    out.push(`### ${story.name}`, '')
    if (story.caption) out.push(story.caption.replace(/\{\{/g, '{ {'), '')
    out.push(`\`\`\`vue story ${options.filter(Boolean).join(' ')}`, story.snippet, '```', '')
  }
  return out.join('\n')
}

export interface StoryOptions {
  viewports: number[]
  height?: number
}

function parseOptions(tokens: string[]): { id: string } & StoryOptions {
  const options = { id: '', viewports: [] as number[] } as { id: string } & StoryOptions
  for (const token of tokens) {
    const [key, value = ''] = token.split('=')
    if (key === 'id') options.id = value
    else if (key === 'viewports') options.viewports = value.split(',').map(Number)
    else if (key === 'height') options.height = Number(value)
  }
  return options
}

// A `vue story` fence, written by examplesMarkdown, renders as a framed live story plus its source.
export function storyFence(md: MarkdownIt) {
  const original = md.renderer.rules.fence!
  md.renderer.rules.fence = (tokens, idx, options, env, self) => {
    const token = tokens[idx]!
    const [lang, kind, ...rest] = token.info.trim().split(/\s+/)
    if (lang !== 'vue' || kind !== 'story') return original(tokens, idx, options, env, self)

    const copy = Object.assign(Object.create(Object.getPrototypeOf(token)), token, { info: 'vue' }) as typeof token
    const highlighted = original([copy], 0, options, env, self)
    const { id, ...settings } = parseOptions(rest)
    const attrs = JSON.stringify(settings).replace(/'/g, '&#39;')
    return `<StoryExample id="${id}" :options='${attrs}'>\n<template #code>\n${highlighted}</template>\n</StoryExample>\n`
  }
}

// Foundations pages hold prose; the few live illustrations are stories next to the page
// (`foundations/<page>.stories.ts`), placed with a `<!-- story Name -->` line.
function foundationsMarkdown(file: string, source: string): string | undefined {
  const slug = file.slice(foundationsDir.length, -3)
  const storiesFile = `${foundationsDir}${slug}.stories.ts`
  if (!existsSync(storiesFile)) return
  const stories = readStories(storiesFile, libraryNames()) as ReadStory[]
  return source.replace(/^<!-- story (\w+) -->$/gm, (_, name: string) => {
    const story = stories.find((s) => s.exportName === name)
    if (!story) throw new Error(`${slug}: no story "${name}" in ${storiesFile}`)
    const show = story.parameters.showcase ?? {}
    return ['```vue story id=foundations-' + `${slug}/${name}`, show.height ? ` height=${show.height}` : '', '\n', story.snippet, '\n```'].join('')
  })
}

// Serves the preview frame: the stories modules by page slug, and the Storybook preview annotations.
export function storiesPlugin(): Plugin {
  return {
    name: 'showcase-stories',
    enforce: 'pre',
    resolveId(id) {
      if (id === registryId) return `\0${registryId}`
    },
    transform(source, id) {
      const file = id.split('?')[0]!
      if (!file.startsWith(foundationsDir) || !file.endsWith('.md')) return
      const out = foundationsMarkdown(file, source)
      if (out !== undefined) this.addWatchFile(`${file.slice(0, -3)}.stories.ts`)
      return out
    },
    load(id) {
      if (id !== `\0${registryId}`) return
      const foundations = readdirSync(foundationsDir)
        .filter((f) => f.endsWith('.stories.ts'))
        .map((f) => [`foundations-${f.slice(0, -'.stories.ts'.length)}`, `${foundationsDir}${f}`] as const)
      const entries = [...(pageSlugs() as string[]).map((slug) => [slug, storiesFileOfPage(slug)] as const), ...foundations]
        .filter(([, file]) => file && existsSync(file))
        .map(([slug, file]) => `  ${JSON.stringify(slug)}: () => import(${JSON.stringify(file)}),`)
      return `export const stories = {\n${entries.join('\n')}\n}\nexport const preview = () => import(${JSON.stringify(previewFile)})\n`
    },
  }
}
