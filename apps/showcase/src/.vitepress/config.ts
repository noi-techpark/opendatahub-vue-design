// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vitepress'
import type { DefaultTheme } from 'vitepress'
// @ts-expect-error plain ESM helper shared with the coverage script
import { compareGroups, pageInfo, pageSlugs } from '../../scripts/lib/library.mjs'
import { apiPlugin } from './plugins/api'
import { foundationsPlugin } from './plugins/foundations'
import { storiesPlugin, storyFence } from './plugins/stories'

const ui = (path: string) => fileURLToPath(new URL(`../../../../packages/ui/src/${path}`, import.meta.url))
const root = fileURLToPath(new URL('../..', import.meta.url))

function componentSidebar(): DefaultTheme.SidebarItem[] {
  const groups = new Map<string, DefaultTheme.SidebarItem[]>()
  for (const slug of pageSlugs() as string[]) {
    const { name, group } = pageInfo(slug) as { name: string; group: string }
    const items = groups.get(group) ?? []
    items.push({ text: name, link: `/components/${slug}` })
    groups.set(group, items)
  }
  return [...groups.entries()]
    .sort(([a], [b]) => compareGroups(a, b))
    .map(([text, items]) => ({ text, collapsed: true, items: items.sort((a, b) => a.text!.localeCompare(b.text!)) }))
}

const platformUrl = process.env.PLATFORM_URL ?? 'http://localhost:6300'

export default defineConfig({
  title: 'Design System',
  description: 'Vue 3 components, tokens and Tailwind preset for the Open Data Hub platform.',
  base: process.env.BASE ?? '/',
  lang: 'en',
  appearance: false,
  cleanUrls: false,
  lastUpdated: false,
  head: [['link', { rel: 'icon', href: '/logo.svg' }]],

  markdown: {
    config(md) {
      md.use(storyFence)
    },
  },

  themeConfig: {
    logo: '/logo.svg',
    siteTitle: 'Design System',
    nav: [
      { text: 'Guide', link: '/guide/getting-started', activeMatch: '/guide/' },
      { text: 'Foundations', link: '/foundations/colors', activeMatch: '/foundations/' },
      { text: 'Components', link: '/components/', activeMatch: '/components/' },
      { text: 'Platform', link: platformUrl },
    ],
    sidebar: {
      '/guide/': [
        {
          text: 'Guide',
          items: [
            { text: 'Getting started', link: '/guide/getting-started' },
            { text: 'Adding a showcase page', link: '/guide/contributing' },
          ],
        },
      ],
      '/foundations/': [
        {
          text: 'Foundations',
          items: [
            { text: 'Colors', link: '/foundations/colors' },
            { text: 'Typography', link: '/foundations/typography' },
            { text: 'Shape and spacing', link: '/foundations/shape-and-spacing' },
            { text: 'Focus and touch targets', link: '/foundations/focus-and-touch' },
            { text: 'Responsive patterns', link: '/foundations/responsive' },
            { text: 'Icons', link: '/foundations/icons' },
          ],
        },
      ],
      '/components/': [{ text: 'Overview', link: '/components/' }, ...componentSidebar()],
    },
    search: { provider: 'local' },
    outline: { level: [2, 3], label: 'On this page' },
    footer: { message: 'Released under AGPL-3.0-or-later. Source Sans 3 is licensed under the SIL OFL.' },
  },

  ignoreDeadLinks: [/^https?:\/\/localhost/],

  vite: {
    plugins: [storiesPlugin(), apiPlugin(), foundationsPlugin()],
    resolve: {
      alias: [
        { find: /^@odh\/design-system$/, replacement: ui('index.ts') },
        { find: 'opendatahub-vue-design/charts', replacement: ui('charts.ts') },
        { find: 'opendatahub-vue-design/map.css', replacement: ui('styles/map.css') },
        { find: 'opendatahub-vue-design/map', replacement: ui('map.ts') },
        { find: 'opendatahub-vue-design/tokens.css', replacement: ui('styles/tokens.css') },
        { find: 'opendatahub-vue-design/fonts.css', replacement: ui('styles/fonts.css') },
      ],
      dedupe: ['vue'],
    },
    optimizeDeps: { include: ['reka-ui', '@lucide/vue', '@internationalized/date', 'chart.js', 'chartjs-plugin-zoom'] },
    css: { postcss: root },
    server: { fs: { allow: [fileURLToPath(new URL('../../../..', import.meta.url))] } },
    define: { __PLATFORM_URL__: JSON.stringify(platformUrl) },
  },
})
