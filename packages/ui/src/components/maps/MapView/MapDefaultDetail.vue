<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: AGPL-3.0-or-later
-->

<script setup lang="ts">
// What the details show when the page gives no `detail` slot (MAP-304): the title, the kind and the
// scalar properties as labelled rows. Part of MapView, not exported. Everything is text; a URL is a
// link only when it is http or https.
import { computed } from 'vue'
import SmartLink from '../../actions/SmartLink/SmartLink.vue'

export interface DetailField {
  /** Property to show. */
  key: string
  /** Label of the row; the key, made readable, without it. */
  label?: string
  /** How the value is written. */
  format?: 'text' | 'number' | 'date' | 'datetime' | 'url'
}

const props = defineProps<{
  headingId: string
  title: string
  kind?: string
  properties: Record<string, unknown>
  fields?: DetailField[]
}>()

const humanize = (key: string) => key.replace(/[_-]+/g, ' ').replace(/([a-z])([A-Z])/g, '$1 $2').replace(/^\w/, (c) => c.toUpperCase())

function safeUrl(value: string): string | undefined {
  try {
    const url = new URL(value)
    return url.protocol === 'https:' || url.protocol === 'http:' ? url.href : undefined
  } catch {
    return undefined
  }
}

const rows = computed(() => {
  const keys: DetailField[] = props.fields ?? Object.keys(props.properties).map((key) => ({ key }))
  return keys.flatMap((field) => {
    const raw = props.properties[field.key]
    if (raw === undefined || raw === null || raw === '' || typeof raw === 'object') return []
    let value = String(raw)
    let href: string | undefined
    if (field.format === 'number' && Number.isFinite(Number(raw))) value = new Intl.NumberFormat().format(Number(raw))
    else if ((field.format === 'date' || field.format === 'datetime') && !Number.isNaN(Date.parse(value))) {
      value = new Intl.DateTimeFormat(undefined, field.format === 'date' ? { dateStyle: 'medium' } : { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(value))
    } else if (field.format === 'url' || (field.format === undefined && /^https?:\/\//i.test(value))) {
      href = safeUrl(value)
      if (field.format === 'url' && !href) return []
    }
    return [{ key: field.key, label: field.label ?? humanize(field.key), value, href }]
  })
})
</script>

<template>
  <div class="flex flex-col gap-2">
    <h3
      :id="headingId"
      class="pr-8 text-ui font-bold"
    >
      {{ title }}
    </h3>
    <p
      v-if="kind"
      class="w-fit rounded-inner border border-line px-1.5 text-caption text-ink-muted"
    >
      {{ kind }}
    </p>
    <dl
      v-if="rows.length"
      class="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 text-body-sm"
    >
      <template
        v-for="row in rows"
        :key="row.key"
      >
        <dt class="text-ink-muted">
          {{ row.label }}
        </dt>
        <dd class="min-w-0 break-words">
          <SmartLink
            v-if="row.href"
            :href="row.href"
            target="_blank"
            rel="noopener noreferrer"
            class="underline underline-offset-2"
          >{{ row.value }}</SmartLink>
          <template v-else>
            {{ row.value }}
          </template>
        </dd>
      </template>
    </dl>
  </div>
</template>
