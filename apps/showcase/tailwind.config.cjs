// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: CC0-1.0

const preset = require('../../packages/ui/tailwind/preset.cjs')

// Typography and radius samples are built from role names at runtime, so Tailwind cannot see them.
const roles = Object.keys(preset.theme.extend.fontSize).map((role) => `text-${role}`)

/** @type {import('tailwindcss').Config} */
module.exports = {
  presets: [preset],
  content: {
    // Pages are not scanned: their prose would turn words like "table" or "flex" into utilities
    // that collide with the VitePress chrome. Examples are the stories, which `../../packages/ui/src` covers.
    files: ['./src/.vitepress/theme/**/*.{vue,ts}', './src/foundations/*.stories.ts', '../../packages/ui/src/**/*.{vue,ts}'],
  },
  // Preflight is applied to preview frames only, see postcss/scoped-preflight.cjs.
  corePlugins: { preflight: false },
  safelist: [...roles, 'rounded-control', 'rounded-inner', 'rounded-full'],
}
