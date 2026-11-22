---
title: Typography
---

<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: CC0-1.0
-->

# Typography

The product face is **Source Sans 3** in regular (400), semi-bold (600) and bold (700), shipped as
Latin-subset WOFF2 files by `fonts.css`. `font-sans` and `font-title` both resolve to it. The mono
stack is the system's, used for code and identifiers.

The Tailwind preset adds **role names** instead of size steps. They do not collide with Tailwind's
own `text-sm` or `text-lg`, which existing apps still use, and they carry line height, weight and
tracking with them. Use a role, never an arbitrary `text-[13px]`.

<TypeScale />

## Guidance

- Body copy is `text-body` (14px) or `text-body-sm` (13px); buttons and navigation use `text-ui` (15px).
- Eyebrows, tags and labels in capitals are the `eyebrow` and `tag` roles, which add the tracking.
- Page titles are `text-title-xl` or `text-display`; card titles `text-title-sm` or `text-heading`.
- Roles that include a weight (`title-*`, `heading`, `display`, `kpi`) are bold; add `font-semibold`
  or `font-normal` to override.
