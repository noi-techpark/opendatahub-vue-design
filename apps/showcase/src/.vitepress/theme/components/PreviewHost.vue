<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: AGPL-3.0-or-later
-->

<script setup lang="ts">
import { type App, type Component, createApp, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { preview, stories } from 'virtual:stories'

const host = ref<HTMLElement>()
const failure = ref('')
const flush = ref(false)
const root = ref<HTMLElement>()
let observer: ResizeObserver | undefined
let app: App | undefined

function report() {
  if (!root.value) return
  window.parent.postMessage({ type: 'preview-height', height: root.value.getBoundingClientRect().height }, window.location.origin)
}

// The browser-only Storybook modules load here, so the server render of the site never touches them.
async function load(id: string) {
  const [slug = '', exportName = ''] = id.split('/')
  const loadStories = (stories as Record<string, () => Promise<Record<string, unknown>>>)[slug]
  if (!loadStories) throw new Error(`No stories for "${slug}".`)
  const [{ composeStories, setProjectAnnotations }, annotations, module] = await Promise.all([import('@storybook/vue3'), preview(), loadStories(), import('../runtime-compiler')])
  setProjectAnnotations(annotations as Parameters<typeof setProjectAnnotations>[0])
  const composed = composeStories(module as Parameters<typeof composeStories>[0]) as Record<string, Component & { parameters?: { layout?: string } }>
  const found = composed[exportName]
  if (!found) throw new Error(`No story "${exportName}" in the ${slug} stories.`)
  flush.value = found.parameters?.layout === 'fullscreen'
  await nextTick()
  // A separate app, created once the template compiler is registered, as Storybook's own renderer does.
  app = createApp(found)
  app.mount(host.value!)
}

onMounted(() => {
  document.documentElement.classList.add('preview-frame')
  observer = new ResizeObserver(report)
  load(new URLSearchParams(window.location.search).get('story') ?? '').catch((error: Error) => {
    failure.value = error.message
  })
})
// The root only exists once ClientOnly has rendered its slot, after this component is mounted.
watch(root, (el) => {
  observer?.disconnect()
  if (el) observer?.observe(el)
})
onBeforeUnmount(() => {
  observer?.disconnect()
  app?.unmount()
})
</script>

<template>
  <ClientOnly>
    <div
      ref="root"
      :class="[flush ? '' : 'p-4', 'flow-root']"
    >
      <div ref="host" />
      <p
        v-if="failure"
        class="p-4 text-body text-danger"
        data-preview-error
      >
        {{ failure }}
      </p>
    </div>
  </ClientOnly>
</template>
