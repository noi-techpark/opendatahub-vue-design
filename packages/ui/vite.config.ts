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

// tokens.css and fonts.css ship as files, not as bundled CSS: consumers decide whether to
// load them (a federated remote gets them from the shell).
function copyStyles(): Plugin {
  return {
    name: 'copy-styles',
    apply: 'build',
    writeBundle() {
      cpSync(`${stylesDir}/tokens.css`, `${distDir}/tokens.css`)
      cpSync(`${stylesDir}/fonts.css`, `${distDir}/fonts.css`)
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
      exclude: ['**/*.stories.ts', '**/*.test.ts'],
    }),
    copyStyles(),
  ],
  build: {
    lib: {
      entry: fileURLToPath(new URL('./src/index.ts', import.meta.url)),
      formats: ['es'],
    },
    cssCodeSplit: false,
    rollupOptions: {
      external: ['vue', 'reka-ui', '@lucide/vue'],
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
