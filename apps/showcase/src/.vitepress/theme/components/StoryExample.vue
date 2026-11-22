<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: AGPL-3.0-or-later
-->

<script setup lang="ts">
import { withBase } from 'vitepress'
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'

const props = defineProps<{
  id: string
  options?: { viewports?: number[]; height?: number }
}>()

const presets = [
  { label: 'Fit', value: 0 },
  { label: '375', value: 375 },
  { label: '768', value: 768 },
  { label: '1280', value: 1280 },
]

// Below this scale a side-by-side pair is too small to read, so the frames stack at their own scale.
const minPairScale = 0.4
// Under about half size a layout cannot be read, so a wide frame scrolls sideways in its box instead.
const minScale = 0.45
const gap = 16

const declared = computed(() => props.options?.viewports ?? [])
const pair = computed(() => declared.value.length > 1)
// 'pair' shows every declared viewport together; a number is one frame at that width, 0 fits the column.
const mode = ref<'pair' | number>(pair.value ? 'pair' : (declared.value[0] ?? 0))
const showCode = ref(false)
const stage = ref<HTMLElement>()
const frames = ref<HTMLIFrameElement[]>([])
const stageWidth = ref(0)
const measured = ref<number[]>([])
const mounted = ref(false)

const widths = computed(() => (mode.value === 'pair' ? declared.value : [mode.value]))
const pairLabel = computed(() => declared.value.join(' + '))

const frameWidth = (width: number) => width || stageWidth.value
// Frames share one scale; the gaps between them are not scaled.
const pairScale = (count: number, sum: number) => (stageWidth.value - gap * (count - 1)) / sum
const sideBySide = computed(() => {
  if (widths.value.length < 2 || !stageWidth.value) return true
  return pairScale(widths.value.length, widths.value.reduce((sum, w) => sum + w, 0)) >= minPairScale
})
const scaleOf = (width: number) => {
  const w = frameWidth(width)
  if (!w || !stageWidth.value) return 1
  if (widths.value.length > 1 && sideBySide.value) return Math.min(1, pairScale(widths.value.length, widths.value.reduce((sum, v) => sum + v, 0)))
  return Math.max(minScale, Math.min(1, stageWidth.value / w))
}

const src = computed(() => `${withBase('/preview.html')}?${new URLSearchParams({ story: props.id })}`)
// An explicit height is for previews that fill the viewport (layouts, overlays); everything
// else follows its content.
const heightOf = (index: number) => props.options?.height ?? measured.value[index] ?? 96

const shownScale = computed(() => (widths.value.length === 1 && widths.value[0] ? Math.round(scaleOf(widths.value[0]) * 100) : 100))

function boxStyle(width: number) {
  if (!mounted.value) return { width: '100%' }
  return { width: `${frameWidth(width) * scaleOf(width)}px` }
}
function clipStyle(width: number, index: number) {
  return { height: `${heightOf(index) * scaleOf(width)}px` }
}
function frameStyle(width: number, index: number) {
  if (!mounted.value) return { width: '100%', height: `${heightOf(index)}px` }
  return { width: `${frameWidth(width)}px`, height: `${heightOf(index)}px`, transform: `scale(${scaleOf(width)})` }
}

function onMessage(event: MessageEvent) {
  if (event.data?.type !== 'preview-height' || typeof event.data.height !== 'number') return
  const index = frames.value.findIndex((frame) => frame?.contentWindow === event.source)
  if (index >= 0) measured.value[index] = Math.ceil(event.data.height)
}

let observer: ResizeObserver | undefined
onMounted(() => {
  mounted.value = true
  window.addEventListener('message', onMessage)
  observer = new ResizeObserver(([entry]) => {
    if (entry) stageWidth.value = entry.contentRect.width
  })
  if (stage.value) observer.observe(stage.value)
})
onBeforeUnmount(() => {
  window.removeEventListener('message', onMessage)
  observer?.disconnect()
})
</script>

<template>
  <figure class="story">
    <div class="story-bar">
      <div
        class="story-widths"
        role="group"
        aria-label="Preview width"
      >
        <button
          v-if="pair"
          type="button"
          :aria-pressed="mode === 'pair'"
          @click="mode = 'pair'"
        >
          {{ pairLabel }}
        </button>
        <button
          v-for="p in presets"
          :key="p.value"
          type="button"
          :aria-pressed="mode === p.value"
          @click="mode = p.value"
        >
          {{ p.label }}
        </button>
        <span
          v-if="mode !== 'pair' && shownScale < 100"
          class="story-scale"
        >{{ shownScale }}%</span>
      </div>
      <button
        type="button"
        class="story-toggle"
        :aria-expanded="showCode"
        @click="showCode = !showCode"
      >
        {{ showCode ? 'Hide code' : 'Show code' }}
      </button>
    </div>
    <div
      ref="stage"
      class="story-stage"
    >
      <div
        class="story-frames"
        :class="{ stacked: !sideBySide }"
      >
        <div
          v-for="(width, index) in widths"
          :key="`${mode}-${width}`"
          class="story-box"
          :style="boxStyle(width)"
        >
          <span
            v-if="widths.length > 1"
            class="story-label"
          >{{ width }}px<template v-if="scaleOf(width) < 1"> · {{ Math.round(scaleOf(width) * 100) }}%</template></span>
          <div
            class="story-clip"
            :style="clipStyle(width, index)"
          >
            <iframe
              :ref="(el) => { if (el) frames[index] = el as HTMLIFrameElement }"
              :src="src"
              :style="frameStyle(width, index)"
              :title="`Live example ${id}, ${width ? `${width}px wide` : 'fitted'}`"
              loading="lazy"
            />
          </div>
        </div>
      </div>
    </div>
    <div
      v-show="showCode"
      class="story-code"
    >
      <slot name="code" />
    </div>
  </figure>
</template>

<style scoped>
.story {
  margin: 20px 0;
  overflow: hidden;
  border: 1px solid var(--vp-c-divider);
  border-radius: 4px;
}

.story-bar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  border-bottom: 1px solid var(--vp-c-divider);
  background: var(--vp-c-bg-alt);
  padding: 6px 8px;
}

.story-widths {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 4px;
}

.story-bar button {
  min-height: 28px;
  border: 1px solid transparent;
  border-radius: 4px;
  padding: 0 10px;
  color: var(--vp-c-text-2);
  font-size: 13px;
  font-weight: 600;
}

.story-bar button:hover {
  background: var(--vp-c-bg-soft);
  color: var(--vp-c-text-1);
}

.story-widths button[aria-pressed='true'] {
  border-color: rgb(var(--color-line-strong));
  background: var(--vp-c-bg);
  color: var(--vp-c-text-1);
}

.story-scale {
  margin-left: 4px;
  color: var(--vp-c-text-3);
  font-size: 12px;
}

.story-stage {
  overflow: hidden;
  background: var(--vp-c-bg);
}

.story-frames {
  display: flex;
  align-items: flex-start;
  gap: 16px;
}

.story-frames.stacked {
  flex-direction: column;
}

.story-box {
  flex: none;
  max-width: 100%;
  overflow-x: auto;
}

.story-label {
  display: block;
  padding: 4px 8px;
  color: var(--vp-c-text-3);
  font-size: 12px;
}

.story-clip {
  position: relative;
  overflow: hidden;
}

.story-clip iframe {
  display: block;
  border: 0;
  transform-origin: top left;
  background: transparent;
}

.story-code :deep(div[class*='language-']) {
  margin: 0;
  border-top: 1px solid var(--vp-c-divider);
  border-radius: 0;
}
</style>
