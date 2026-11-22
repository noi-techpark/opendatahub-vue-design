// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: CC0-1.0

module.exports = {
  plugins: [
    require('./src/.vitepress/plugins/scoped-preflight.cjs')(),
    require('tailwindcss')({ config: `${__dirname}/tailwind.config.cjs` }),
    require('autoprefixer'),
  ],
}
