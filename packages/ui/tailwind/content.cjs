// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: CC0-1.0

// The built files whose class names a consumer's Tailwind 3 compiles. The library keeps each component's classes
// in its own file, so a consumer that scans less than `all` must scan what the components it uses import, and
// the folders a component's files live in change between releases. These lists change with them; the consumer
// only names the list. src/styles/tailwindContent.test.ts fails when a list misses a file its components import.
const path = require('node:path')

const dist = path.join(__dirname, '..', 'dist')
const scan = (...folders) => folders.map((folder) => path.join(dist, folder).split(path.sep).join('/'))

module.exports = {
  // Everything the library ships
  all: scan('**/*.js'),
  // SeriesChart and SeriesSparkline with the parts they draw with
  charts: scan(
    'components/data-display/SeriesChart/**/*.js',
    'components/data-display/SeriesSparkline/**/*.js',
    'components/data-display/SeriesSwatch/**/*.js',
    'utils/classes.js',
    'utils/fillTemplate.js',
    'utils/useElementSize.js',
    'utils/useMediaQuery.js',
  ),
}
