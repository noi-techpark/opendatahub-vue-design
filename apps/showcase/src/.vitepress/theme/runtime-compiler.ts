// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import { compile } from '@vue/compiler-dom'
import * as Vue from 'vue'
import { registerRuntimeCompiler } from 'vue'

// Stories declare `template` strings. VitePress ships Vue's runtime-only build, so this adds the
// template compiler (what Vue's full build registers) in the preview frame only.
const cache = new Map<string, Vue.RenderFunction>()

registerRuntimeCompiler((template: string) => {
  let render = cache.get(template)
  if (!render) {
    const { code } = compile(template, { hoistStatic: true })
    render = new Function('Vue', code)(Vue) as Vue.RenderFunction
    ;(render as { _rc?: boolean })._rc = true
    cache.set(template, render)
  }
  return render
})
