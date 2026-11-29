<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: CC0-1.0
-->

# Figma audit — Open Data Hub Platform (v3)

Source: `26SeMMSwAY7DdlpWAFIuaQ`, Page 1. Current round is **v3** (boards `123:821`–`123:824`,
plus `Site ·` boards `132:*`). v1/v2 are history and are ignored.

## What the file is

- ~40 screen mockups, all **desktop at 1280px**. No mobile or tablet frames exist.
- Layers are an HTML import (`div`, `span`, `b`): there are **no Figma components or variables**,
  only one instance (`Logo Open Data Hub`). Linked libraries are community kits (Material 3,
  iOS, …), unused by the screens.
- Intro v3 → `99 Component library` (`122:12798`) is the written inventory below. It is the
  closest thing to a spec and is used as the component list.

Consequence: tokens are inferred from the screens' values, and responsive behaviour has to be
designed here, not extracted.

## Tokens (from catalog screen `122:1688`, cross-checked visually on `122:2892`, `122:9876`)

### Colour
| Role | Value | Seen as |
|---|---|---|
| ink / primary fill | `#1f2125` | text, primary button, active segment, strong borders |
| ink-muted | `#565a64` | secondary text |
| ink-subtle | `#8a8d94` | form borders, placeholder, disabled |
| border | `#e3e4e7` | card and section dividers |
| border-strong-alt | `#d5d7db` | input borders |
| surface-sunken | `#fafafa`, `#f3f3f3` | info bars, map, "known issues" box |
| accent | `#50742f` | Search button, active nav underline |
| success bg / fg | `#d4f2d4` / `#2d4a19` | OPEN tag |
| warning bg / fg | `#fbecc8` / `#6b4a00` (`#8a5a00` dot) | UPON REQUEST, known-issue dot |
| danger bg / fg | `#faf1f3` / `#d12953` | DEPRECATED, expiry warnings |

### Typography
- Family: **Source Sans 3** (Regular 400, SemiBold 600, Bold 700). `Inter` appears 12× — likely an
  import artefact; to confirm with design.
- Mono: used for component names in the doc boards only, not in product UI (CodePanel will need one).
- Sizes in use: 11 (eyebrow/tag, tracked 0.66–1.32px, uppercase), 12, 13 (body-sm, dominant),
  14, 15 (buttons/nav), 16, 18 (card titles), ~30–34 (page titles).
- Line-height ≈ 1.42–1.45 throughout.

### Shape
- Radius: 4px (default), 3px (tags), 999px (pills: chips, segmented Yes/No).
- Borders: 1px default, 1.5px on emphasised controls (selected tier card, outline buttons).
- No shadows observed.

## Component inventory (from `99 Component library`, v3)

**Reused as is:** Button/Primary, Button/Secondary, Tag/Category, Tag/Status-Amber, Nav/Header,
Data Browser table + Field Inspector, Analytics real-time alarms table.

**Extended:** Card/Dataset, Tag/Status (green / dark / red), Detail tabs, Update History,
Metadata block.

**New:** DatasetHeader, FilterPanel, Icon (Feather), AccountNav, TierCard,
TokenRow + TokenReveal modal, PresetChip (now `ChoiceChipGroup`) + PermissionChecklist, QualityScore, ExploreTable,
CodePanel, Toggle, Stepper, Drawer, Modal.

### Layering

Foundations are the tokens (`packages/ui/src/styles`) and the icon set (`@lucide/vue`). Components
sit in `packages/ui/src/components/<role>/Name/` when they would make sense outside Open Data Hub
(`actions`, `forms`, `feedback`, `navigation`, `overlays`, `data-display`, `layout`), and in
`packages/ui/src/domain/<area>/Name/` when they carry its concepts (`catalog`, `dataset`,
`account`). `docs/conventions.md` has the placement rule.

The Figma names `Tag/Status` and `Tag/Status-Amber` collapse into one `Tag` with `tone`.

## Responsive (designed here; Figma has desktop only)

Breakpoints (mobile-first): `sm` 640, `md` 768 (tablet), `lg` 1024, `xl` 1280 (design width).

| Pattern on desktop | Tablet (768–1023) | Mobile (<768) |
|---|---|---|
| Header: nav + actions inline | nav inline, secondary links in menu | logo + menu button → Drawer |
| Filter sidebar (catalog, category) | Drawer from "Filters (n)" button | same, full-height sheet |
| Account sidebar | section button under the header → left Drawer | same |
| Card grid 3-col | 2-col | 1-col |
| Category page: list + map columns | map below list | map behind a toggle |
| Data tables | full table, scrolls sideways below its `min-w` (720px default) | cards: title, one `·`-joined meta line, at most two labelled fields (column `mobile` priorities) |
| TierCard row ×3 | 3 → scroll-snap | stacked |
| Touch targets | ≥ 44px on coarse pointers |

Page width: the header and layouts with a side rail (account shell, catalogue filters) span the full
width with the rail flush left; pages without a rail centre their content in `container` (1440px).
Rules in `docs/conventions.md` → Responsive.
