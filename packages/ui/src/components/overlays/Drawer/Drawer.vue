<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: AGPL-3.0-or-later
-->

<script setup lang="ts">
import { ChevronDown, ChevronLeft, ChevronRight, ChevronUp, X } from '@lucide/vue'
import {
  DialogClose,
  DialogContent,
  DialogOverlay,
  DialogPortal,
  DialogRoot,
  DialogTitle,
} from 'reka-ui'
import { computed, nextTick, ref, watch } from 'vue'
import { focusRing } from '../../../utils/classes'
import IconButton from '../../actions/IconButton/IconButton.vue'

type TabPosition = 'start' | 'center' | 'end'

const sideTabPositions: Record<TabPosition, string> = {
  start: 'top-[calc(var(--odh-header-height,65px)+1rem)]',
  center: 'top-1/2 -translate-y-1/2',
  end: 'bottom-6',
}
const bottomTabPositions: Record<TabPosition, string> = {
  start: 'left-4',
  center: 'left-1/2 -translate-x-1/2',
  end: 'right-4',
}
// White on the accent green is 5.4:1, on accent-strong 7.8:1.
const tabTones = {
  neutral: 'border-line bg-surface text-ink hover:bg-surface-muted',
  accent: 'border-accent bg-accent text-accent-on hover:border-accent-strong hover:bg-accent-strong',
}

const props = withDefaults(
  defineProps<{
    /** Heading in the header and the dialog's accessible name; kept as a screen-reader-only title when `headerless`. */
    title: string
    /** `bottom` is a sheet that rises from the lower edge, for narrow screens. */
    side?: 'left' | 'right' | 'bottom'
    /** Width of a side drawer: `md` is 360px, `lg` is 520px. */
    size?: 'md' | 'lg'
    /** Accessible name of the close button; pass a translation. */
    closeLabel?: string
    /** For content that brings its own close control; the title stays for assistive technology. */
    headerless?: boolean
    /**
     * `false` floats the drawer over the page below the app header, without overlay, focus trap or
     * scroll lock: the page stays usable and keeps its layout, and only the close button or Esc
     * pressed inside the drawer closes it. A non-modal bottom sheet is at most 60% of the viewport.
     */
    modal?: boolean
    /** Offers a button in the header that folds a non-modal drawer into a tab at its edge (`v-model:minimized`). */
    minimizable?: boolean
    /** Accessible name of the minimize button; pass a translation. */
    minimizeLabel?: string
    /**
     * Where the tab of a minimized drawer sits along its edge: `start` is the top of a side drawer,
     * just below the app header, or the left of a bottom sheet. Unset, a side drawer's tab sits at
     * the `end` and a bottom sheet's at the `center`.
     */
    tabPosition?: TabPosition
    /** `accent` fills the tab with the accent green, for a tab that must not be missed. */
    tabTone?: 'neutral' | 'accent'
  }>(),
  {
    side: 'right',
    size: 'md',
    closeLabel: 'Close',
    modal: true,
    minimizeLabel: 'Minimize',
    tabTone: 'neutral',
  },
)

const emit = defineEmits<{
  /** Esc was pressed inside the drawer; call `preventDefault()` to keep it open, for example to step back inside it. */
  escapeKeyDown: [event: KeyboardEvent]
}>()

defineSlots<{
  /** Scrollable body of the drawer. */
  default?: () => unknown
  /** Pinned bar below the body for actions such as apply or save; omitted when empty. */
  footer?: () => unknown
  /** Text of the tab a minimized drawer leaves at its edge; the title when empty. */
  tab?: () => unknown
}>()

/** Whether the drawer is shown; bind with `v-model:open`, updated when the user closes it via the button, overlay or Escape. */
const open = defineModel<boolean>('open', { default: false })

/** A minimized drawer keeps its content, hidden, and leaves a tab that restores it; non-modal only. */
const minimized = defineModel<boolean>('minimized', { default: false })

const folded = computed(() => !props.modal && minimized.value)
const tabPlacement = computed(() =>
  props.side === 'bottom'
    ? ['bottom-0 rounded-t-control border-b-0', bottomTabPositions[props.tabPosition ?? 'center']]
    : [
      sideTabPositions[props.tabPosition ?? 'end'],
      props.side === 'left' ? 'left-0 rounded-r-control border-l-0' : 'right-0 rounded-l-control border-r-0',
    ],
)
const content = ref<{ $el: HTMLElement }>()
const tab = ref<HTMLButtonElement>()
const minimizeButton = ref<{ $el: HTMLElement }>()

const foldIcon = computed(() =>
  props.side === 'bottom' ? ChevronDown : props.side === 'left' ? ChevronLeft : ChevronRight,
)
const unfoldIcon = computed(() =>
  props.side === 'bottom' ? ChevronUp : props.side === 'left' ? ChevronRight : ChevronLeft,
)

// Focus follows the fold, so a keyboard user is never left on a hidden control.
watch(folded, async (now) => {
  await nextTick()
  if (now) tab.value?.focus()
  else minimizeButton.value?.$el.focus()
})
watch(open, (now) => {
  if (!now) minimized.value = false
})

function onEscape(event: KeyboardEvent) {
  // A non-modal drawer shares the page: Esc pressed outside it, or while it is folded, is the page's.
  const inside = content.value?.$el.contains(document.activeElement) ?? false
  if (!props.modal && (folded.value || !inside)) {
    event.preventDefault()
    return
  }
  emit('escapeKeyDown', event)
}

function onInteractOutside(event: Event) {
  if (!props.modal) event.preventDefault()
}
</script>

<template>
  <DialogRoot
    v-model:open="open"
    :modal="modal"
  >
    <DialogPortal>
      <DialogOverlay
        v-if="modal"
        class="fixed inset-0 z-40 bg-ink/40"
      />
      <DialogContent
        ref="content"
        :aria-describedby="undefined"
        :class="[
          'fixed z-50 flex-col bg-surface text-ink',
          folded ? 'hidden' : 'flex',
          modal ? '' : 'shadow-[0_8px_24px_rgb(var(--color-ink)/0.14)]',
          side === 'bottom'
            ? [
              'inset-x-0 bottom-0 rounded-t-control border-t border-line',
              modal ? 'max-h-[92dvh]' : 'max-h-[60dvh]',
            ]
            : [
              modal ? 'inset-y-0' : 'bottom-0 top-[var(--odh-header-height,65px)]',
              size === 'lg' ? 'w-[min(100%,520px)]' : 'w-[min(100%,360px)]',
              side === 'left' ? 'left-0 border-r border-line' : 'right-0 border-l border-line',
            ],
        ]"
        @escape-key-down="onEscape"
        @interact-outside="onInteractOutside"
      >
        <DialogTitle
          v-if="headerless"
          class="sr-only"
        >
          {{ title }}
        </DialogTitle>
        <div
          v-else
          class="flex shrink-0 items-center justify-between gap-3 border-b border-line px-4 py-3"
        >
          <DialogTitle class="text-title-sm">
            {{ title }}
          </DialogTitle>
          <span class="flex items-center gap-1">
            <IconButton
              v-if="minimizable && !modal"
              ref="minimizeButton"
              :label="minimizeLabel"
              size="md"
              data-drawer-minimize
              @click="minimized = true"
            >
              <component
                :is="foldIcon"
                class="size-5"
                aria-hidden="true"
              />
            </IconButton>
            <DialogClose as-child>
              <IconButton
                :label="closeLabel"
                size="md"
              >
                <X
                  class="size-5"
                  aria-hidden="true"
                />
              </IconButton>
            </DialogClose>
          </span>
        </div>
        <div class="min-h-0 flex-1 overflow-y-auto">
          <slot />
        </div>
        <div
          v-if="$slots.footer"
          class="shrink-0 border-t border-line p-4"
        >
          <slot name="footer" />
        </div>
      </DialogContent>
      <button
        v-if="open && folded"
        ref="tab"
        type="button"
        aria-expanded="false"
        :class="[
          'fixed z-50 flex min-h-touch max-w-[min(calc(100%-2rem),320px)] items-center gap-2 border px-3 py-2 text-body-sm font-bold shadow-[0_8px_24px_rgb(var(--color-ink)/0.14)]',
          focusRing,
          tabTones[tabTone],
          tabPlacement,
        ]"
        data-drawer-tab
        @click="minimized = false"
      >
        <component
          :is="unfoldIcon"
          class="size-4 shrink-0"
          aria-hidden="true"
        />
        <span class="truncate"><slot name="tab">{{ title }}</slot></span>
      </button>
    </DialogPortal>
  </DialogRoot>
</template>
