<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: CC0-1.0
-->

# Conventions

Rules every component in this library follows. `docs/audit.md` holds the Figma inventory and the
responsive patterns.

## Source of truth
- Figma file `26SeMMSwAY7DdlpWAFIuaQ`, round **v3** only: Intro `123:821`, A Discovery `123:822`,
  B Identity and access `123:823`, C Account area `123:824`. Screens are 1280px desktop only.
- Layers are an HTML import (`div`/`span`), not Figma components: derive component boundaries from
  repetition across screens, never from layer names.
- Reference apps: opendatahub-databrowser and analytics v2. opendatahub-catalog is a prototype; do
  not copy from it.

## Naming
- No `odh`/`Odh` in component, file, CSS variable or class names. Plain names (`Button`,
  `DatasetCard`).
- One folder per component holding `Name.vue`, `Name.stories.ts` and `Name.test.ts`. Where it goes:
  would it make sense in an app that has nothing to do with Open Data Hub? Then
  `packages/ui/src/components/<role>/Name/` with role one of `actions`, `forms`, `feedback`,
  `navigation`, `overlays`, `data-display`, `layout`, `maps`. Otherwise (datasets, distributions, tokens, tiers,
  requests) `packages/ui/src/domain/<area>/Name/` with area one of `catalog`, `dataset`, `account`. A new
  role or area is a new folder; the showcase sidebar group and the Storybook title
  (`Components/<Role>/Name`, `Domain/<Area>/Name`) follow from it.
- No barrel files per folder: `packages/ui/src/index.ts` is the single public entry. Cross-cutting
  tests live next to what they test (`utils/link.test.ts`).
- Tokens are CSS variables `--color-*` (RGB channels) in `packages/ui/src/styles/tokens.css`, exposed through
  `packages/ui/tailwind/preset.cjs` with semantic names, and for Tailwind 4 apps through `packages/ui/src/styles/tailwind4.css`,
  whose test fails when it misses a name of the preset.

## Styling
- Tailwind utilities only, using the preset's semantic tokens (`ink`, `ink-muted`, `line`,
  `surface-*`, `primary`, `accent`, `success|warning|danger(-soft)`, `focus`; text roles
  `text-eyebrow` … `text-display`, plus `text-hero`, `text-stat` and `text-lead` for marketing blocks, no arbitrary `text-[Npx]`; `rounded-control`/`rounded-inner`). No hex values, no legacy
  colours (`green-*`, `gray-*`, `hint-*`), no `<style>` blocks unless unavoidable.
- Components rely on nothing global but Tailwind Preflight (in federated apps the shell owns it).
- Visible focus via `focusRing`; small controls get `touchTarget` (44px hit area on coarse pointers).

## Responsive
- Mobile-first, Tailwind breakpoints (sm 640, md 768, lg 1024, xl 1280). Figma has desktop only;
  patterns in `docs/audit.md`: sidebars become drawers below `lg`, grids collapse, tables become
  cards below `md`, header actions move into the menu.
- Figma frames are 1280px samples, not limits. Never copy a measured content width into a cap
  (`max-w-[934px]`, `max-w-[860px]`).
- The header spans the full width with the page gutters (`containerPadding`: `px-4 sm:px-6 lg:px-10`),
  so the logo stays at the left edge on every page.
- Layouts with a side rail (account shell, catalogue filters) are full-width: the rail is flush with
  the left edge and the content fills the rest. Centring them leaves the rail floating on wide screens.
- Content pages without a rail (homepage, dataset detail, forms, footer) centre their content in
  `container` (`maxWidth.container` 1440px plus the gutters); backgrounds and borders may stay
  full-bleed.
- Content fills its column. Only long prose gets `max-w-measure` (70ch); a single-column form may use
  `max-w-form` and the hero search `max-w-search`. Component-intrinsic sizes (a 264px sidebar, a 520px
  drawer, a table's scroll `min-w-*`) stay, because they size a part, not the page.
- Tables become cards below `md` by column priority, not by dumping every column as "label: value":
  `DataTableColumn.mobile` is `title` (heading), `meta` (unlabelled, joined with ` · ` on one line),
  `field` (label above value) or `hidden`. Every use sets it explicitly: one title, one meta line, at
  most two fields, one primary action beside the title and the rest in an overflow menu.
- Sideways scroll containers set their vertical axis too: `overflow-x-auto` alone makes `overflow-y` `auto`, so any pixel a child sticks out (a `-mb-px` underline) shows a vertical scrollbar thumb. A strip of tabs uses `scrollStrip` (`overflow-y-hidden`, no native scrollbar, so it is as tall with overflow as without), `scrollStripFade` and `useScrollOverflow` (`data-overflow` on the strip), with its rule drawn inside (`tabRule`) and its focus ring inset (`insetFocusRing`). A wide table's frame is `overflow-x-auto overflow-y-hidden` and keeps its native horizontal scrollbar. `utils/scrollContainers.test.ts` fails on a source that sets `overflow-x-auto` without `overflow-y-*`.
- Table cells never overflow their column: every table sets `wrapAnywhere` (`overflow-wrap: anywhere`), so an unbreakable value (a bitstring, a URL, an id) wraps anywhere inside its cell instead of being clamped, and its full text stays readable and selectable. `anywhere`, unlike `break-words`, lowers the cell's minimum width, which keeps an auto-layout column from growing to the word. Give auto-layout columns a `min-w-*` so the wrapping value cannot squeeze the others, and prefer `table-fixed`.
- Full screens live in the apps that use the library, not in stories; check them at 1920, 1280, 768 and 375.

## Vue
- `<script setup lang="ts">`, typed `defineProps`/`defineEmits`, `defineModel`, `useId()`.
- Visual variants are props, not separate components. Business logic stays out; components are
  presentational and emit intents.
- Links: a component that takes an `href` renders `SmartLink`, never a bare `<a>`, so internal paths go through the router component the app registers with `provideLinkComponent`. External URLs, `mailto:`, `#hash`, `target` and `download` stay plain anchors.
- Native semantic HTML first; Reka UI for dialogs, drawers, toggle groups, tabs, menus.
- User-facing strings that are not content are overridable props (i18n happens in the apps).

## URL state
- A view's tab, page, search, filters, sort, map layers and view, selected record and addressable panel live in the URL, through `opendatahub-vue-design/url-state` (ADR 0002, `docs/url-state.md`). Components never read or write the URL; the page does, and documents its schema next to its route.

## Dependencies
- Only OSI-licensed open-source packages. Today: vue, reka-ui, @lucide/vue (icons),
  @internationalized/date (the calendar dates of the date pickers) and highlight.js (BSD-3-Clause; colours the code of
  `CodePanel`, loaded as `lib/core` with seven languages, pinned to an exact version and left external in the
  build so consumers install it with its licence). Adding one needs a reason.
- Heavy libraries are optional peers behind their own entry point (`opendatahub-vue-design/map`:
  maplibre-gl BSD-3, terra-draw and its MapLibre adapter MIT) and are imported dynamically; the main
  entry never imports them.

## Code
- SPDX header on every file (AGPL-3.0-or-later for src, CC0-1.0 for config/docs).
- Comments only for why / invariants / edge cases. No narration, no changelog comments.

## Definition of done
- Story per component showing all variants and states. The stories are also the examples on the component's showcase page (`apps/showcase`, see "Adding a showcase page"); the page itself holds prose only.
- Tests for behaviour (v-model, emits, a11y attributes).
- `npm run typecheck`, `npm test`, `npm run build`, `npm run build-storybook` pass from the repository root (npm workspaces: `packages/ui`, `apps/showcase`).
- Screenshots compared against Figma at 1280; differences fixed or listed.
