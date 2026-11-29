<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: CC0-1.0
-->

# Open Data Hub Vue design system

[![REUSE Compliance](https://github.com/noi-techpark/opendatahub-vue-design/actions/workflows/reuse.yml/badge.svg)](https://github.com/noi-techpark/odh-docs/wiki/REUSE#badges)

The Vue 3 design system of the Open Data Hub: the tokens, the components and the dashboard widgets that
the Open Data Hub web applications are built from, with the apps that document and exercise them.
It is an npm workspace; one `npm install` at the root sets up everything.

## Packages

| Path | Package | What it is |
|---|---|---|
| `packages/ui` | `@odh/design-system` | Design tokens, the Tailwind preset, Vue components, the map, charts and the `url-state` module that keeps a view's state in the URL. Documented in Storybook and in the showcase. |
| `packages/widgets` | `@odh/widgets` | The dashboard widgets as custom elements, with their option schemas and `catalogue.json`. Consumed as source. See [its README](packages/widgets/README.md). |

## Apps

| Path | What it is | Run | Port |
|---|---|---|---|
| `apps/showcase` | The documentation site (VitePress): foundations, components with live examples and their API | `npm run showcase` | 6500 |
| `apps/platform` | Mock-ups of the Open Data Hub platform (discovery, datasets, distributions, account) on mock data | `npm run dev` | 6300 |
| `apps/dashboard` | A clickable journey of the console's customisable dashboard, on mock data | `npm run dashboard` | 6310 |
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
"@odh/design-system": "github:noi-techpark/opendatahub-vue-design#ui-v0.1.0",
"@odh/widgets": "github:noi-techpark/opendatahub-vue-design#widgets-v0.2.0"
```

npm cannot install a package from a subdirectory, so each release tag points at a commit whose tree
is one package alone, built, with its licences. `scripts/release.sh packages/ui` builds the package at
its current version and creates the tag (`ui-v<version>`); push it with `git push origin <tag>`. A
release needs a clean working tree and a version that has no tag yet.

To try unreleased changes in a consumer, link the package from a checkout (`npm link` here and
`npm link @odh/design-system` there) and build it with `npm run build -w packages/ui`.

## Licence

The code is AGPL-3.0-or-later. Configuration, documentation, images and generated catalogues are CC0-1.0;
the Source Sans 3 fonts are under the SIL Open Font License 1.1. The repository follows the
[REUSE specification](https://reuse.software): every file's licence is in its header or in
[REUSE.toml](REUSE.toml), the texts are in [LICENSES](LICENSES), and `reuse lint` runs in CI.
