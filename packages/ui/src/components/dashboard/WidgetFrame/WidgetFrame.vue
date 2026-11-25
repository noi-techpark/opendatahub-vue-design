<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: AGPL-3.0-or-later
-->

<script setup lang="ts">
import { GripVertical, Settings2, Trash2 } from '@lucide/vue'
import { computed, ref, useId } from 'vue'
import { focusRing } from '../../../utils/classes'
import IconButton from '../../actions/IconButton/IconButton.vue'

const props = withDefaults(
  defineProps<{
    /** Name of the widget; the frame's heading and the base of the control labels. */
    title: string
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
const grabbed = ref(false)
const live = ref('')
const label = (template: string) => template.replace('{title}', props.title)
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
    :aria-labelledby="headingId"
    :class="[
      'flex h-full min-h-0 flex-col rounded-control border bg-surface',
      editing ? 'border-dashed border-ink-muted' : 'border-line',
    ]"
  >
    <header class="flex min-h-9 shrink-0 items-center gap-1 border-b border-line px-3 py-1.5">
      <button
        v-if="editing"
        type="button"
        :aria-label="label(handleLabel)"
        :aria-pressed="grabbed"
        :title="label(handleLabel)"
        :class="[
          'widget-handle -ml-1 inline-flex size-9 shrink-0 cursor-grab items-center justify-center rounded-control text-ink-muted hover:bg-surface-muted pointer-coarse:size-11',
          grabbed ? 'bg-primary text-on-primary hover:bg-primary' : '',
          focusRing,
        ]"
        @keydown="onKeydown"
        @blur="drop('')"
      >
        <GripVertical
          class="size-4"
          aria-hidden="true"
        />
      </button>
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
</template>
