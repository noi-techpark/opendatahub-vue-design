// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: CC0-1.0

// Used by Storybook and tests only; consumers compile the classes with their own config.
/** @type {import('tailwindcss').Config} */
module.exports = {
  presets: [require('./tailwind/preset.cjs')],
  content: ['./src/**/*.{vue,ts}', './.storybook/**/*.{ts,vue}'],
}
