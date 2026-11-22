<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: AGPL-3.0-or-later
-->

<script setup lang="ts">
import { withBase } from 'vitepress'
import { data as pages } from '../components.data'

// The loader returns pages already ordered by group.
const groups = [...new Set(pages.map((p) => p.group))].map((title) => ({ title, items: pages.filter((p) => p.group === title) }))
</script>

<template>
  <section
    v-for="group in groups"
    :key="group.title"
  >
    <h2>{{ group.title }}</h2>
    <div class="cards">
      <a
        v-for="page in group.items"
        :key="page.url"
        :href="withBase(page.url)"
        class="card"
      >
        <span class="name">{{ page.name }}</span>
        <span class="summary">{{ page.description }}</span>
      </a>
    </div>
  </section>
</template>

<style scoped>
.cards {
  display: grid;
  gap: 12px;
  margin-top: 16px;
  grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
}

/* Doubled selector: .vp-doc a would otherwise win and colour the whole card as a link. */
.card.card {
  display: block;
  border: 1px solid var(--vp-c-divider);
  border-radius: 4px;
  padding: 12px;
  color: var(--vp-c-text-1);
  text-decoration: none;
}

.card.card:hover {
  background: var(--vp-c-bg-soft);
}

.name {
  display: block;
  font-size: 15px;
  font-weight: 700;
}

.summary {
  display: block;
  margin-top: 4px;
  color: var(--vp-c-text-2);
  font-size: 13px;
  font-weight: 400;
  line-height: 1.42;
}
</style>
