<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: AGPL-3.0-or-later
-->

<script setup lang="ts">
import { Lock } from '@lucide/vue'
import Button from '../../../components/actions/Button/Button.vue'
import CodePanel from '../../../components/data-display/CodePanel/CodePanel.vue'
import type { CodeTab } from '../../../components/data-display/CodePanel/CodePanel.vue'
import SegmentedControl from '../../../components/forms/SegmentedControl/SegmentedControl.vue'
import Select from '../../../components/forms/Select/Select.vue'
import type { SelectOption } from '../../../components/forms/Select/Select.vue'
import TextInput from '../../../components/forms/TextInput/TextInput.vue'

export type PlaygroundMode = 'api' | 'embed'

withDefaults(
  defineProps<{
    /** Heading of the playground card, rendered as an `h2`; defaults to "Try the API". */
    title?: string
    /** Supporting line under the title, e.g. what the endpoints return. */
    description?: string
    /** Choices of the endpoint dropdown; the selected value is bound through `v-model:endpoint`. */
    endpoints: SelectOption[]
    /** Names of the editable parameters, in display order. */
    parameters: string[]
    /** One block per tab: the response, then the same call as code. */
    outputs: CodeTab[]
    /** Snippet drawn on the Embed tab. */
    embedCode: string
    /** Status line of the last response, e.g. `200 OK · 142 ms`. */
    status?: string
    /** The dataset needs permission: the request panel is replaced by `locked`. */
    disabled?: boolean
    /** Text of the locked state; pass a translation. */
    lockedMessage?: string
    /** Text of the submit button; pass a translation. */
    sendLabel?: string
    /** Label of the endpoint dropdown and the heading above it; pass a translation. */
    endpointLabel?: string
    /** Legend of the parameter inputs; pass a translation. */
    parametersLabel?: string
    /** Accessible name of the API / Embed switch; pass a translation. */
    modeLabel?: string
    /** Name of the snippet on the Embed tab; pass a translation. */
    embedLabel?: string
    /** Name of the response and code panel; pass a translation. */
    outputLabel?: string
  }>(),
  {
    title: 'Try the API',
    sendLabel: 'Send request',
    endpointLabel: 'Endpoint',
    parametersLabel: 'Parameters',
    modeLabel: 'Playground mode',
    embedLabel: 'Embed code',
    outputLabel: 'Response and code',
    lockedMessage: 'This dataset is available on request',
  },
)

defineEmits<{
  /** Fires when the request form is submitted, by the button or Enter in a parameter input; the host runs the call and updates `outputs`. */
  send: []
}>()

defineSlots<{
  /** Next to the send button, e.g. the invitation to register. */
  hint?: () => unknown
  /** Action of the locked state, e.g. Request access. */
  locked?: () => unknown
}>()

/** Active view: `api` shows the request form and response, `embed` the embed snippet. */
const mode = defineModel<PlaygroundMode>('mode', { default: 'api' })
/** Value of the selected endpoint option. */
const endpoint = defineModel<string>('endpoint')
/** Parameter values keyed by name; entries missing here render as empty inputs. */
const values = defineModel<Record<string, string>>('values', { default: () => ({}) })
/** `value` of the `outputs` tab currently shown. */
const output = defineModel<string>('output')

function setValue(name: string, value: string) {
  values.value = { ...values.value, [name]: value }
}
</script>

<template>
  <section class="overflow-hidden rounded-control border border-line bg-surface">
    <div class="flex flex-wrap items-start justify-between gap-x-6 gap-y-3 px-5 py-5 sm:px-8 sm:py-6">
      <div class="min-w-0">
        <h2 class="text-title-lg">
          {{ title }}
        </h2>
        <p
          v-if="description"
          class="mt-1 text-body text-ink-muted"
        >
          {{ description }}
        </p>
      </div>
      <SegmentedControl
        v-model="mode"
        shape="square"
        :aria-label="modeLabel"
        :options="[
          { value: 'api', label: 'API', disabled },
          { value: 'embed', label: 'Embed', disabled },
        ]"
      />
    </div>

    <div
      v-if="disabled"
      class="flex flex-wrap items-center justify-between gap-4 border-t border-line bg-surface-sunken px-5 py-8 sm:px-8"
    >
      <p class="flex items-center gap-3 text-body-lg">
        <Lock
          class="size-5 shrink-0"
          aria-hidden="true"
        />
        {{ lockedMessage }}
      </p>
      <slot name="locked" />
    </div>

    <div
      v-else-if="mode === 'embed'"
      class="border-t border-line bg-surface-sunken p-5 sm:p-8"
    >
      <CodePanel
        :label="embedLabel"
        :code="embedCode"
      />
    </div>

    <div
      v-else
      class="grid grid-cols-[minmax(0,1fr)] border-t border-line lg:grid-cols-[minmax(0,420px)_minmax(0,1fr)]"
    >
      <form
        class="flex flex-col gap-5 p-5 sm:p-8 lg:border-r lg:border-line"
        @submit.prevent="$emit('send')"
      >
        <div>
          <p class="mb-1.5 text-body font-bold">
            {{ endpointLabel }}
          </p>
          <Select
            v-model="endpoint"
            :label="endpointLabel"
            :options="endpoints"
            block
            class="font-mono !text-body-sm"
          />
        </div>
        <fieldset>
          <legend class="mb-2 text-body font-bold">
            {{ parametersLabel }}
          </legend>
          <div class="flex flex-col gap-3">
            <div
              v-for="name in parameters"
              :key="name"
              class="grid grid-cols-[88px_minmax(0,1fr)] items-center gap-3"
            >
              <span
                class="font-mono text-body-sm"
                aria-hidden="true"
              >{{ name }}</span>
              <TextInput
                :model-value="values[name] ?? ''"
                :label="name"
                hide-label
                class="font-mono"
                @update:model-value="(value) => setValue(name, value)"
              />
            </div>
          </div>
        </fieldset>
        <div class="flex flex-wrap items-center gap-x-4 gap-y-2">
          <Button
            variant="primary"
            type="submit"
            size="lg"
          >
            {{ sendLabel }}
          </Button>
          <span class="text-body text-ink-muted"><slot name="hint" /></span>
        </div>
      </form>
      <div class="min-w-0 border-t border-line bg-surface-sunken p-4 sm:p-5 lg:border-t-0">
        <CodePanel
          v-model:tab="output"
          :label="outputLabel"
          :tabs="outputs"
          :status="status"
          :line-numbers="false"
        />
      </div>
    </div>
  </section>
</template>
