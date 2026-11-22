---
title: Adding a showcase page
---

<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: CC0-1.0
-->

# Adding a showcase page

The site is generated from the library. A component needs its stories and one short markdown file with
the prose; the examples, code snippets and API tables appear on their own.

## What is generated

- **Component list and sidebar**: one entry per page in `apps/showcase/src/components/`, grouped by the
  folder the component lives in: `components/<role>/` gives a group such as "Forms" or "Data display",
  `domain/<area>/` a group such as "Domain: Catalog". A page has no `group` field; move the component to
  change its group.
- **Heading, import line and API tables**: props, events, slots and exported types are read from the
  `.vue` file with `vue-component-meta` at build time, so they cannot drift from the code. JSDoc on
  a prop (`/** … */`) becomes its description.
- **Examples**: every story in the component's `*.stories.ts` is rendered live in its own frame, in the order
  of the file, under its name. The frame loads the story through Storybook's portable stories
  (`composeStories`) with `.storybook/preview.ts` applied, so decorators, args and global styles match
  Storybook. Examples exist once, in the stories; the page holds no example markup.
- **Code snippet** under each example (collapsed): built from the story's `render` template and `args`, with
  the imports it needs. It follows the story, so it needs no upkeep.

## Steps

1. Put the component in its own folder under `packages/ui/src/components/<role>/<Name>/` (generic) or
   `packages/ui/src/domain/<area>/<Name>/` (specific to Open Data Hub), then export it from
   `packages/ui/src/index.ts`.
2. Write `<Name>.stories.ts` beside it: one story per variant and state. A story is also the example on the
   page, so give it a clear export name (`WithIcon` shows as "With icon").
3. Run `node scripts/scaffold.mjs ComponentName` in `apps/showcase`. It writes a prose-only page and seeds the
   accessibility and responsive notes from the source.
4. Fill in `description` and the purpose paragraph, then rewrite the Accessibility and Responsive sections from
   how the component behaves. The examples appear between the purpose text and the first `##` section.
5. `npm run check:coverage -w apps/showcase` lists exported components that have no page or no stories file, pages
   without a component and components outside both folders.

Roles in use: Actions, Data display, Feedback, Forms, Layout, Maps, Navigation, Overlays. Areas: Account,
Catalog, Dataset. A new folder becomes a new sidebar group, roles first, then domain areas.

## Describing a story

A story's caption is its JSDoc comment or `parameters.docs.description.story`:

```ts
/** Without `mobile` set, the first column is the title and every other column a labelled field. */
export const MobileStacked: Story = { globals: { viewport: { value: 'mobile', isRotated: false } } }
```

A story pinned to a Storybook viewport (`globals.viewport` or `parameters.viewport.defaultViewport`) opens in a frame of
that width.

## Showcase parameters

Set under `parameters.showcase` on the stories `meta` (every story) or on one story, which overrides the meta.
Write them as plain literals: the page reads the file without running it.

| Parameter | Effect |
|---|---|
| `viewports: [1280, 375]` | Shows the story at each width next to each other, stacked when the column is too narrow. The buttons above the frame switch to one width. Use it for components whose layout changes by breakpoint. |
| `height: 460` | Fixed frame height in px, for overlays and layouts that fill the viewport. Without it the frame follows its content. |

`parameters.layout: 'fullscreen'` removes the padding around the story, as in Storybook.

## Choosing which stories a page shows

By default a page shows every story. The frontmatter can narrow that; names are story export names:

```md
---
description: '…'
exclude: [Tablet, Mobile]
---
```

`stories: [Default, Compact]` lists exactly those stories in that order instead. The coverage check fails on a name
the stories file does not export.
