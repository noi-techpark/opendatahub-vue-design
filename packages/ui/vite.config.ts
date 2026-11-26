// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: CC0-1.0

import { cpSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import vue from '@vitejs/plugin-vue'
import type { Plugin } from 'vite'
import { defineConfig } from 'vitest/config'
import dts from 'vite-plugin-dts'

const stylesDir = fileURLToPath(new URL('./src/styles', import.meta.url))
const distDir = fileURLToPath(new URL('./dist', import.meta.url))

// The stylesheets ship as files, not as bundled CSS: consumers decide whether to
// load them (a federated remote gets them from the shell).
function copyStyles(): Plugin {
  return {
    name: 'copy-styles',
    apply: 'build',
    writeBundle() {
      cpSync(`${stylesDir}/tokens.css`, `${distDir}/tokens.css`)
      cpSync(`${stylesDir}/fonts.css`, `${distDir}/fonts.css`)
      cpSync(`${stylesDir}/map.css`, `${distDir}/map.css`)
      cpSync(`${stylesDir}/map-core.css`, `${distDir}/map-core.css`)
      cpSync(`${stylesDir}/tailwind4.css`, `${distDir}/tailwind4.css`)
      cpSync(`${stylesDir}/fonts`, `${distDir}/fonts`, { recursive: true })
    },
  }
}

export default defineConfig({
  plugins: [
    vue(),
    dts({
      tsconfigPath: './tsconfig.json',
      include: ['src'],
      entryRoot: 'src',
      exclude: ['**/*.stories.ts', '**/*.test.ts', '**/*.fake.ts'],
    }),
    copyStyles(),
  ],
  build: {
    lib: {
      entry: {
        index: fileURLToPath(new URL('./src/index.ts', import.meta.url)),
        charts: fileURLToPath(new URL('./src/charts.ts', import.meta.url)),
        map: fileURLToPath(new URL('./src/map.ts', import.meta.url)),
        shape: fileURLToPath(new URL('./src/shape.ts', import.meta.url)),
        'url-state': fileURLToPath(new URL('./src/url-state.ts', import.meta.url)),
        'url-state-vue': fileURLToPath(new URL('./src/url-state-vue.ts', import.meta.url)),
      },
      formats: ['es'],
    },
    cssCodeSplit: false,
    rollupOptions: {
      external: ['vue', 'reka-ui', '@lucide/vue', '@internationalized/date', /^highlight\.js(\/|$)/, 'chart.js', /^chart\.js\//, 'chartjs-plugin-zoom', /^maplibre-gl(\/|$)/, /^terra-draw/],
      // One file per component keeps class strings findable by the consumer's Tailwind
      // content glob and lets bundlers drop unused components.
      output: { preserveModules: true, preserveModulesRoot: 'src', entryFileNames: '[name].js' },
    },
  },
  test: {
    environment: 'happy-dom',
    include: ['src/**/*.test.ts'],
  },
})
