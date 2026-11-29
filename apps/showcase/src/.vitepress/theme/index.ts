// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import 'opendatahub-vue-design/fonts.css'
import 'opendatahub-vue-design/tokens.css'
import DefaultTheme from 'vitepress/theme'
import type { Theme } from 'vitepress'
import './style.css'
import './tokens-map.css'
import Layout from './Layout.vue'
import ColorTokens from './components/ColorTokens.vue'
import ComponentIndex from './components/ComponentIndex.vue'
import IconGallery from './components/IconGallery.vue'
import PreviewHost from './components/PreviewHost.vue'
import ShapeScale from './components/ShapeScale.vue'
import StoryExample from './components/StoryExample.vue'
import TypeScale from './components/TypeScale.vue'

export default {
  extends: DefaultTheme,
  Layout,
  enhanceApp({ app }) {
    app.component('StoryExample', StoryExample)
    app.component('PreviewHost', PreviewHost)
    app.component('ColorTokens', ColorTokens)
    app.component('TypeScale', TypeScale)
    app.component('ShapeScale', ShapeScale)
    app.component('IconGallery', IconGallery)
    app.component('ComponentIndex', ComponentIndex)
  },
} satisfies Theme
