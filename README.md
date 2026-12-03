<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: CC0-1.0
-->

# Open Data Hub Vue design system

[![REUSE Compliance](https://github.com/noi-techpark/opendatahub-vue-design/actions/workflows/reuse.yml/badge.svg)](https://github.com/noi-techpark/odh-docs/wiki/REUSE#badges)

The Vue 3 design system of the Open Data Hub: the tokens and components the Open Data Hub web
applications are built from, with the showcase that documents them. It is an npm workspace; one
`npm install` at the root sets up everything.

## Package

`packages/ui` is the package `opendatahub-vue-design`: the design tokens, the Tailwind preset, Vue
components, the map, charts and the `url-state` module that keeps a view's state in the URL. It is
documented in Storybook and in the showcase.

## Apps

| Path | What it is | Run | Port |
|---|---|---|---|
| `apps/showcase` | The documentation site (VitePress): foundations, components with live examples and their API | `npm run showcase` | 6500 |
| `packages/ui` (Storybook) | The components in isolation | `npm run storybook` | 6006 |

```
npm install            # once, at the root
npm run typecheck      # every workspace
npm test               # every workspace
npm run build          # every workspace
npm run build-storybook
npm run check:coverage # every component has its showcase page
```

Conventions for components, tokens and stories are in [docs/conventions.md](docs/conventions.md); the
decisions are in [docs/adr](docs/adr).

## Using it

Consumers depend on a release tag of this repository, as a git dependency, not on a registry:

```json
"opendatahub-vue-design": "github:noi-techpark/opendatahub-vue-design#v0.1.0"
```

npm cannot install a package from a subdirectory, so a release tag points at a commit whose tree is
the package alone, built, with its licences. `scripts/release.sh` builds the package at its current
version and creates the tag (`v<version>`); push it with `git push origin <tag>`. A release needs a
clean working tree and a version that has no tag yet.

A Tailwind 3 consumer that scans `node_modules/opendatahub-vue-design/dist` takes the whole of it with
`dist/**/*.js`, or one part with the lists of `opendatahub-vue-design/tailwind-content` (`all`, `charts`), never paths it
writes itself: a component's files can change folders between releases, and a scan of the old folder silently loses the
classes of whatever moved. A Tailwind 4 app imports `tailwind4.css`, which carries its own `@source`. See
[Getting started](apps/showcase/src/guide/getting-started.md#tailwind).

To try unreleased changes in a consumer, link the package from a checkout (`npm link` here and
`npm link opendatahub-vue-design` there) and build it with `npm run build -w packages/ui`.

## Licence

The code is AGPL-3.0-or-later. Configuration, documentation, images and generated catalogues are CC0-1.0;
the Source Sans 3 fonts are under the SIL Open Font License 1.1. The repository follows the
[REUSE specification](https://reuse.software): every file's licence is in its header or in
[REUSE.toml](REUSE.toml), the texts are in [LICENSES](LICENSES), and `reuse lint` runs in CI.
