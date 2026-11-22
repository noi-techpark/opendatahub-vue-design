---
title: Responsive patterns
---

<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: CC0-1.0
-->

# Responsive patterns

The Figma file has desktop screens only (1280px), so the responsive behaviour was designed with the
library. Components are mobile-first and use Tailwind's default breakpoints.

| Breakpoint | Min width | Typical device |
|---|---|---|
| `sm` | 640px | large phone, landscape |
| `md` | 768px | tablet |
| `lg` | 1024px | small laptop |
| `xl` | 1280px | the design width |

The preset also adds `pointer-coarse` for touch screens (see [touch targets](./focus-and-touch)).

## Patterns

| On desktop | Tablet (768–1023px) | Mobile (below 768px) |
|---|---|---|
| Header with navigation and actions inline | Navigation inline, secondary links in the menu | Logo and a menu button that opens a drawer |
| Filter sidebar (catalogue, category) | Drawer from a "Filters (n)" button | Same, as a full-height sheet |
| Account sidebar | Section button under the header, opening a left drawer | Same |
| Card grid, three columns | Two columns | One column |
| Category page: list and map side by side | Map below the list | Map behind a toggle |
| Data tables | Full table; scrolls sideways when narrower than its minimum width | Cards by column priority: title, one meta line, at most two labelled fields |
| Tier cards in a row of three | Scroll-snap | Stacked |

In practice: sidebars become drawers below `lg`, grids collapse, tables become cards below `md`
(see [DataTable](../components/data-table) for the column priorities), and header actions move into
the menu.

## Page width

Figma frames are 1280px samples, not limits; no layout copies a Figma width as a cap.

- The header spans the full width with the page gutters (`containerPadding`: 16, 24, then 40px from
  `lg`), so the wordmark stays at the left edge on every page.
- Layouts with a side rail ([AccountShell](../components/account-shell),
  [FilterLayout](../components/filter-layout)) are full-width: the rail is flush with the left edge and
  the content fills the rest.
- Pages without a rail (homepage, dataset detail, forms, footer) centre their content in `container`,
  at most 1440px plus the gutters.
- Inside a column, content fills the width. Only long prose is capped, at `max-w-measure` (70
  characters); single-column forms may use `max-w-form`.

## Previewing

Every example on a component page runs in its own frame, so media queries see the frame width and
not the window's. Use the **375**, **768** and **1280** buttons above an example to resize it; wider
frames than the page are scaled down to fit, and the scale is shown next to the buttons.

Components that choose between two layouts in script (for instance `DataTable`) read
`matchMedia` once and mount one layout only, so a slot is never rendered twice.
