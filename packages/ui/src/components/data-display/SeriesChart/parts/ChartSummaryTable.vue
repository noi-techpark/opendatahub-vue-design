<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: AGPL-3.0-or-later
-->

<!-- The table sits in a block that clips it: a table box is not clipped by its
own overflow, and an absolutely positioned one starts at the top of its flex
parent, over the legend -->
<template>
  <div class="sr-only">
    <table data-testid="chart-summary">
      <caption>
        {{
          caption
        }}
      </caption>
      <thead>
        <tr>
          <th scope="col">{{ headers.series }}</th>
          <th scope="col">{{ headers.count }}</th>
          <th scope="col">{{ headers.range }}</th>
          <th scope="col">{{ headers.latest }}</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="row in rows" :key="row.key">
          <th scope="row">{{ row.label }}</th>
          <td>{{ row.count }}</td>
          <td>{{ row.range }}</td>
          <td>{{ row.latest }}</td>
        </tr>
      </tbody>
    </table>
  </div>
</template>

<script setup lang="ts">
import type { SummaryRow } from '../model/entries'

defineProps<{
  caption: string
  rows: SummaryRow[]
  // Column headers
  headers: { series: string; count: string; range: string; latest: string }
}>()
</script>
