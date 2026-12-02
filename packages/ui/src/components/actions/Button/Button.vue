<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: AGPL-3.0-or-later
-->

<script setup lang="ts">
import { Loader2 } from '@lucide/vue'
import { computed } from 'vue'
import { focusRing, touchTarget } from '../../../utils/classes'
import SmartLink from '../SmartLink/SmartLink.vue'

export type ButtonVariant = 'primary' | 'secondary' | 'accent' | 'accent-outline' | 'ghost' | 'link' | 'danger'
export type ButtonSize = 'xs' | 'sm' | 'md' | 'lg'

const props = withDefaults(
  defineProps<{
    /** Visual weight; `primary` and `accent` mark the main action, `danger` a destructive one, `link` renders inline text. */
    variant?: ButtonVariant
    /** Height and padding scale; `link` ignores it and inherits the surrounding font size. */
    size?: ButtonSize
    /** Renders a link instead of a `<button>`, routed client-side for internal paths; ignored while disabled or loading. */
    href?: string
    /** Native button type; `button` by default so a button in a form never submits it by accident. */
    type?: 'button' | 'submit' | 'reset'
    /** Dims the button and blocks interaction; a disabled `href` button falls back to an inert `<button>`. */
    disabled?: boolean
    /** Swaps the leading slot for a spinner and blocks interaction, e.g. while a request is pending. */
    loading?: boolean
    /** Stretches to the full width of the container. */
    block?: boolean
  }>(),
  { variant: 'secondary', size: 'md', type: 'button' },
)

defineSlots<{
  /** Icon before the label; replaced by the spinner while `loading`. */
  leading?: () => unknown
  /** Visible label; wrap icon-only content in `IconButton` instead, which requires an accessible name. */
  default?: () => unknown
  /** Icon or indicator after the label, such as an arrow for navigation. */
  trailing?: () => unknown
}>()

const variantClasses: Record<ButtonVariant, string> = {
  primary: 'bg-primary text-primary-on font-bold hover:bg-ink',
  secondary: 'border border-line-strong bg-surface text-ink font-bold hover:bg-surface-muted',
  accent: 'bg-accent text-accent-on font-bold hover:bg-accent-strong',
  'accent-outline': 'border-1.5 border-accent bg-surface text-ink font-bold hover:bg-surface-muted',
  ghost: 'text-ink font-semibold hover:bg-surface-muted',
  link: 'text-ink underline underline-offset-2 hover:text-ink-muted',
  danger: 'bg-danger-soft text-danger font-bold hover:brightness-95',
}

const sizeClasses: Record<ButtonSize, string> = {
  xs: 'h-[23px] gap-1 px-2 text-body-sm',
  sm: 'h-[29px] gap-1.5 px-2.5 text-body-sm',
  md: 'h-10 gap-2 px-3.5 text-ui',
  lg: 'h-[46px] gap-2 px-5 text-body-lg',
}

const isInactive = computed(() => props.disabled || props.loading)

const classes = computed(() => [
  'inline-flex shrink-0 items-center justify-center whitespace-nowrap rounded-control transition-colors',
  focusRing,
  // A host that underlines every link must not underline a button drawn as one.
  props.variant === 'link' ? 'gap-1 text-[inherit]' : ['no-underline', sizeClasses[props.size]],
  variantClasses[props.variant],
  (props.size === 'xs' || props.size === 'sm') && props.variant !== 'link' ? touchTarget : '',
  props.block ? 'w-full' : '',
  isInactive.value ? 'pointer-events-none opacity-50' : '',
])
</script>

<template>
  <SmartLink
    v-if="href && !isInactive"
    :href="href"
    :class="classes"
  >
    <slot name="leading" />
    <slot />
    <slot name="trailing" />
  </SmartLink>
  <button
    v-else
    :type="type"
    :class="classes"
    :disabled="isInactive"
    :aria-busy="loading || undefined"
  >
    <Loader2
      v-if="loading"
      class="size-4 animate-spin"
      aria-hidden="true"
    />
    <slot
      v-else
      name="leading"
    />
    <slot />
    <slot name="trailing" />
  </button>
</template>
