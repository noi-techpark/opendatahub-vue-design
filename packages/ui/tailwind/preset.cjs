// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: CC0-1.0

// Semantic colours resolve to CSS variables from tokens.css so a theme can override them at
// runtime; they are stored as RGB channels so opacity modifiers (`bg-ink/10`) keep working.
const plugin = require('tailwindcss/plugin')

const token = (name) => `rgb(var(--color-${name}) / <alpha-value>)`

// Kept from @odh/design-tokens so databrowser and analytics keep compiling after switching
// presets. New code uses the semantic names below.
const legacyColors = {
  green: { 400: '#50742f', 500: '#476929', 700: '#234009' },
  gray: {
    50: '#f4f8f9',
    100: '#f1f3f4',
    200: '#efefef',
    250: '#e3e4e7',
    300: '#dcdde1',
    400: '#e0e1e5',
    600: '#707c7e',
    700: '#494d50',
    900: '#3c4043',
  },
  'hint-calm': '#2264E5',
  'hint-calm-secondary': '#ebf0fa',
  'hint-info': '#50742f',
  'hint-info-secondary': 'rgba(80, 116, 47, 0.1)',
  'hint-warning': '#aa5b00',
  'hint-warning-secondary': '#fdf2e6',
  'hint-error': '#d12953',
  'hint-error-secondary': '#faf0f3',
  error: '#ff0000',
  reference: '#2264E5',
}

/** @type {import('tailwindcss').Config} */
module.exports = {
  theme: {
    extend: {
      colors: {
        ...legacyColors,
        ink: {
          DEFAULT: token('ink'),
          muted: token('ink-muted'),
          subtle: token('ink-subtle'),
          disabled: token('ink-disabled'),
        },
        surface: {
          DEFAULT: token('surface'),
          sunken: token('surface-sunken'),
          muted: token('surface-muted'),
        },
        line: {
          DEFAULT: token('line'),
          strong: token('line-strong'),
        },
        primary: { DEFAULT: token('primary'), on: token('on-primary') },
        accent: {
          DEFAULT: token('accent'),
          strong: token('accent-strong'),
          on: token('on-accent'),
        },
        success: { DEFAULT: token('success'), soft: token('success-soft') },
        warning: {
          DEFAULT: token('warning'),
          soft: token('warning-soft'),
          dot: token('warning-dot'),
        },
        environment: { DEFAULT: token('environment'), on: token('on-environment') },
        danger: { DEFAULT: token('danger'), soft: token('danger-soft') },
        focus: token('focus'),
        map: {
          pin: token('map-pin'),
          'pin-dimmed': token('map-pin-dimmed'),
          kind: Object.fromEntries([1, 2, 3, 4, 5, 6, 7, 8].map((n) => [n, token(`map-kind-${n}`)])),
        },
        chart: Object.fromEntries([1, 2, 3, 4, 5, 6, 7, 8].map((n) => [n, token(`chart-${n}`)])),
      },
      fontFamily: {
        sans: ['"Source Sans 3"', 'SourceSansPro', 'system-ui', 'sans-serif'],
        title: ['"Source Sans 3"', 'SourceSansPro', 'system-ui', 'sans-serif'],
        mono: ['ui-monospace', 'SFMono-Regular', 'Menlo', 'monospace'],
      },
      // Role names, not sizes: they do not collide with Tailwind's text-sm/text-lg that the
      // existing apps use.
      fontSize: {
        '2xs': '0.625rem',
        '3xs': '0.5rem',
        eyebrow: ['11px', { lineHeight: '1.45', letterSpacing: '0.12em', fontWeight: '700' }],
        tag: ['11px', { lineHeight: '1.45', letterSpacing: '0.08em', fontWeight: '700' }],
        'eyebrow-md': ['12px', { lineHeight: '1.45', letterSpacing: '0.08em', fontWeight: '700' }],
        'eyebrow-lg': ['13px', { lineHeight: '1.42', letterSpacing: '0.08em', fontWeight: '700' }],
        caption: ['12px', { lineHeight: '1.4' }],
        'body-sm': ['13px', { lineHeight: '1.42' }],
        body: ['14px', { lineHeight: '1.43' }],
        ui: ['15px', { lineHeight: '1.43' }],
        'body-lg': ['16px', { lineHeight: '1.44' }],
        'title-sm': ['18px', { lineHeight: '1.25', fontWeight: '700' }],
        heading: ['18px', { lineHeight: '1.45', fontWeight: '700' }],
        'title-md': ['20px', { lineHeight: '1.43', fontWeight: '700' }],
        kpi: ['22px', { lineHeight: '1.3', fontWeight: '700' }],
        title: ['24px', { lineHeight: '1.2', fontWeight: '700' }],
        'title-lg': ['28px', { lineHeight: '1.41', fontWeight: '700' }],
        'title-xl': ['30px', { lineHeight: '1.42', fontWeight: '700' }],
        display: ['32px', { lineHeight: '1.15', fontWeight: '700' }],
        hero: ['56px', { lineHeight: '1.05', fontWeight: '700' }],
        stat: ['40px', { lineHeight: '1', fontWeight: '700' }],
        lead: ['20px', { lineHeight: '1.45' }],
      },
      borderRadius: {
        control: '4px',
        inner: '3px',
      },
      borderWidth: {
        1.5: '1.5px',
      },
      // `container` is the app frame (header, content, footer); `measure` caps prose only; `form` is
      // the deliberate width of a single-column form; `search` the hero search field.
      maxWidth: {
        container: '90rem',
        measure: '70ch',
        form: '46rem',
        search: '54rem',
      },
      minHeight: {
        touch: '44px',
      },
      minWidth: {
        touch: '44px',
      },
    },
  },
  plugins: [
    plugin(({ addVariant }) => {
      addVariant('pointer-coarse', '@media (pointer: coarse)')
    }),
    // The list of a native select, drawn in the design's language where the browser lets it
    // (customizable select); elsewhere the operating system's list stays, which is still usable.
    plugin(({ addComponents }) => {
      addComponents({
        '@supports (appearance: base-select)': {
          'select.odh-select, select.odh-select::picker(select)': { appearance: 'base-select' },
          'select.odh-select': { alignItems: 'center' },
          '.odh-select::picker-icon': { display: 'none' },
          '.odh-select::picker(select)': {
            marginBlock: '4px',
            minWidth: 'anchor-size(width)',
            maxHeight: 'min(320px, 50dvh)',
            padding: '4px',
            border: '1px solid rgb(var(--color-line-strong))',
            borderRadius: '4px',
            background: 'rgb(var(--color-surface))',
            color: 'rgb(var(--color-ink))',
            boxShadow: '0 8px 24px rgb(var(--color-ink) / 0.14)',
          },
          '.odh-select option': {
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            minHeight: '36px',
            padding: '4px 8px',
            borderRadius: '3px',
            cursor: 'pointer',
          },
          '.odh-select option:hover, .odh-select option:focus-visible': {
            background: 'rgb(var(--color-surface-muted))',
          },
          '.odh-select option:checked': { fontWeight: '700' },
          '.odh-select option:disabled': {
            color: 'rgb(var(--color-ink-disabled))',
            cursor: 'not-allowed',
          },
          '@media (pointer: coarse)': { '.odh-select option': { minHeight: '44px' } },
          '.odh-select option::checkmark': { order: '1', marginLeft: 'auto', color: 'rgb(var(--color-accent))' },
        },
      })
    }),
  ],
}
