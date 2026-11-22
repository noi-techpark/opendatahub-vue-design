// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

const { readFileSync } = require('node:fs')
const { dirname, join } = require('node:path')
const postcss = require('postcss')

// Components rely on Tailwind Preflight, which would restyle the VitePress chrome if applied
// globally. This swaps `@scoped-preflight;` for Preflight limited to `html.preview-frame`, the
// document that previews render in. The class sits in `:where` so every rule keeps the type-selector
// specificity Preflight normally has and still beats VitePress's own element resets, which would
// otherwise leave `button` without a border style.
const scope = 'html:where(.preview-frame)'

function scoped(selector) {
  return selector
    .split(',')
    .map((part) => part.trim())
    .flatMap((part) => {
      if (part === 'html' || part === ':host') return [scope]
      if (part === 'body') return [`${scope} body`]
      if (part === '*') return [scope, `${scope} *`]
      return [`${scope} ${part}`]
    })
    .join(', ')
}

// Once, not AtRule: Tailwind runs as a root plugin and has to see the injected theme() calls.
module.exports = () => ({
  postcssPlugin: 'scoped-preflight',
  Once(root) {
    root.walkAtRules('scoped-preflight', (atRule) => {
      const file = join(dirname(require.resolve('tailwindcss/package.json')), 'src/css/preflight.css')
      const preflight = postcss.parse(readFileSync(file, 'utf8'), { from: file })
      preflight.walkRules((rule) => {
        rule.selector = scoped(rule.selector)
      })
      atRule.replaceWith(preflight.nodes)
    })
  },
})
module.exports.postcss = true
