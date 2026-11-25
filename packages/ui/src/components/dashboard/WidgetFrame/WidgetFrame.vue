<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: AGPL-3.0-or-later
-->

<script setup lang="ts">
import { Settings2, Trash2 } from '@lucide/vue'
import { computed, onBeforeUnmount, onMounted, onUpdated, ref, useId } from 'vue'
import IconButton from '../../actions/IconButton/IconButton.vue'
import WidgetHandle from './WidgetHandle.vue'

const props = withDefaults(
  defineProps<{
    /** Name of the widget; the frame's heading and the base of the control labels. */
    title: string
    /**
     * `card` is the bordered tile with a title bar. `plain` draws the widget's own content with no
     * border and no title bar, for headings and text that lay the dashboard out; while editing it
     * gets the dashed outline and its controls float over the top right corner, so the content does
     * not move.
     */
    variant?: 'card' | 'plain'
    /** Shows the edit chrome: outline, handle, configure and remove. The body is not interactive while editing. */
    editing?: boolean
    /** Hides the configure button for widgets that have no options. */
    configurable?: boolean
    /** Whether the widget may be resized from the keyboard; a fixed-size widget only moves. */
    resizable?: boolean
    /** Label of the keyboard handle; `{title}` is replaced. */
    handleLabel?: string
    /** Label of the configure button; `{title}` is replaced. */
    configureLabel?: string
    /** Label of the remove button; `{title}` is replaced. */
    removeLabel?: string
    /** Text read out when the handle is picked up. */
    pickedUpText?: string
    /** Text read out when the handle is dropped. */
    droppedText?: string
    /** Position text read out after every keyboard move or resize, set by the parent, which knows the grid. */
    announcement?: string
  }>(),
  {
    variant: 'card',
    configurable: true,
    resizable: true,
    handleLabel: 'Move or resize {title}',
    configureLabel: 'Configure {title}',
    removeLabel: 'Remove {title}',
    pickedUpText: 'Picked up. Arrow keys move, Shift and arrow keys resize, Enter or Escape drops.',
    droppedText: 'Dropped.',
    announcement: '',
  },
)

const emit = defineEmits<{
  /** Arrow key while picked up: a step in grid cells, `dx` and `dy` each -1, 0 or 1. */
  move: [dx: number, dy: number]
  /** Shift and arrow key while picked up: a change in grid cells. */
  resize: [dw: number, dh: number]
  /** Fires when the configure button is clicked. */
  configure: []
  /** Fires when the remove button is clicked. */
  remove: []
}>()

defineSlots<{
  /** The widget. */
  default?: () => unknown
  /** Extra buttons in the title bar outside edit mode, such as a refresh or an open-in-tool link. */
  actions?: () => unknown
}>()

const headingId = useId()

// A plain frame draws its edit controls over its corner; in a narrow one that would cover the
// content, so the content starts below them. A plain body that scrolls is reachable by keyboard,
// so it is measured again whenever its content changes: a re-render of the frame, or a change
// inside a child component that the frame never sees (the mutation observer).
const NARROW = 280
const root = ref<HTMLElement>()
const plainBody = ref<HTMLElement>()
const narrow = ref(false)
const overflowing = ref(false)
let observer: ResizeObserver | undefined
let mutations: MutationObserver | undefined

function measure() {
  narrow.value = (root.value?.clientWidth ?? NARROW) < NARROW
  const body = plainBody.value
  overflowing.value = !!body && body.scrollHeight > body.clientHeight + 1
}

onMounted(() => {
  measure()
  if (plainBody.value && typeof MutationObserver !== 'undefined') {
    mutations = new MutationObserver(measure)
    mutations.observe(plainBody.value, { childList: true, subtree: true, characterData: true })
  }
  if (typeof ResizeObserver === 'undefined') return
  observer = new ResizeObserver(measure)
  for (const element of [root.value, plainBody.value]) {
    if (element) observer.observe(element)
  }
})
onUpdated(measure)
onBeforeUnmount(() => {
  observer?.disconnect()
  mutations?.disconnect()
})
const grabbed = ref(false)
const live = ref('')
const label = (template: string) => template.replace('{title}', () => props.title)
const spoken = computed(() => (grabbed.value && props.announcement ? props.announcement : live.value))

function drop(text: string) {
  if (!grabbed.value) return
  grabbed.value = false
  live.value = text
}

function onKeydown(event: KeyboardEvent) {
  if (!grabbed.value) {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault()
      grabbed.value = true
      live.value = props.pickedUpText
    }
    return
  }
  const delta: Record<string, [number, number]> = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }
  const step = delta[event.key]
  if (step) {
    event.preventDefault()
    if (event.shiftKey && props.resizable) emit('resize', step[0], step[1])
    else if (!event.shiftKey) emit('move', step[0], step[1])
    return
  }
  if (event.key === 'Enter' || event.key === ' ' || event.key === 'Escape') {
    event.preventDefault()
    drop(props.droppedText)
  }
}
</script>

<template>
  <section
    v-if="variant === 'card'"
    :aria-labelledby="headingId"
    :class="[
      'flex h-full min-h-0 flex-col rounded-control border bg-surface',
      editing ? 'border-dashed border-ink-muted' : 'border-line',
    ]"
  >
    <header class="flex min-h-9 shrink-0 items-center gap-1 border-b border-line px-3 py-1.5">
      <WidgetHandle
        v-if="editing"
        class="-ml-1"
        :label="label(handleLabel)"
        :grabbed="grabbed"
        @keydown="onKeydown"
        @blur="drop('')"
      />
      <h3
        :id="headingId"
        class="min-w-0 flex-1 truncate text-body font-bold"
      >
        {{ title }}
      </h3>
      <template v-if="editing">
        <IconButton
          v-if="configurable"
          :label="label(configureLabel)"
          size="md"
          @click="emit('configure')"
        >
          <Settings2
            class="size-4"
            aria-hidden="true"
          />
        </IconButton>
        <IconButton
          :label="label(removeLabel)"
          size="md"
          @click="emit('remove')"
        >
          <Trash2
            class="size-4"
            aria-hidden="true"
          />
        </IconButton>
      </template>
      <slot
        v-else
        name="actions"
      />
    </header>
    <div
      :class="['relative min-h-0 flex-1 overflow-auto', editing ? 'pointer-events-none select-none' : '']"
      :inert="editing || undefined"
    >
      <slot />
    </div>
    <p
      class="sr-only"
      role="status"
      aria-live="polite"
    >
      {{ spoken }}
    </p>
  </section>

  <div
    v-else
    ref="root"
    :role="editing ? 'group' : undefined"
    :aria-label="editing ? title : undefined"
    :class="[
      'relative h-full min-h-0 overflow-hidden rounded-control',
      editing ? 'border border-dashed border-ink-muted bg-surface' : '',
    ]"
  >
    <div
      v-if="editing"
      class="absolute right-1 top-1 z-10 flex items-center gap-1 rounded-control border border-line bg-surface p-0.5 shadow-sm"
    >
      <WidgetHandle
        :label="label(handleLabel)"
        :grabbed="grabbed"
        @keydown="onKeydown"
        @blur="drop('')"
      />
      <IconButton
        v-if="configurable"
        :label="label(configureLabel)"
        size="md"
        @click="emit('configure')"
      >
        <Settings2
          class="size-4"
          aria-hidden="true"
        />
      </IconButton>
      <IconButton
        :label="label(removeLabel)"
        size="md"
        @click="emit('remove')"
      >
        <Trash2
          class="size-4"
          aria-hidden="true"
        />
      </IconButton>
    </div>
    <div
      ref="plainBody"
      :class="['h-full min-h-0 overflow-auto', editing ? 'pointer-events-none select-none' : '', editing && narrow ? 'pt-11' : '']"
      :inert="editing || undefined"
      :tabindex="overflowing && !editing ? 0 : undefined"
      :role="overflowing && !editing ? 'region' : undefined"
      :aria-label="overflowing && !editing ? title : undefined"
    >
      <slot />
    </div>
    <p
      class="sr-only"
      role="status"
      aria-live="polite"
    >
      {{ spoken }}
    </p>
  </div>
</template>
