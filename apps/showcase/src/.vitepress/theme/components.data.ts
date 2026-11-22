// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import { createContentLoader } from 'vitepress'
// @ts-expect-error plain ESM helper shared with the config and the coverage script
import { compareGroups, pageInfo } from '../../../scripts/lib/library.mjs'

export interface ComponentPage {
  name: string
  url: string
  group: string
  description: string
}

declare const data: ComponentPage[]
export { data }

export default createContentLoader('components/*.md', {
  transform(pages): ComponentPage[] {
    return pages
      .filter((page) => !page.url.endsWith('/components/'))
      .map((page): ComponentPage => {
        const slug = page.url.split('/').pop()!.replace(/\.html$/, '')
        const { name, group, description } = pageInfo(slug)
        return { name, url: page.url, group, description }
      })
      .sort((a, b) => compareGroups(a.group, b.group) || a.name.localeCompare(b.name))
  },
})
