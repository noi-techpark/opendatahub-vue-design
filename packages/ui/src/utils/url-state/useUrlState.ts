// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import { computed, getCurrentScope, onScopeDispose, ref, shallowRef, watch } from 'vue'
import type { Ref, WritableComputedRef } from 'vue'
import type { HistoryMode } from './codecs'
import { serialize, toParams, toQueryRecord, urlBudget } from './schema'
import type { Fields, QueryRecord, UrlSchema, UrlStateOf } from './schema'

/** The part of a vue-router `Router` the composable uses, so the package does not depend on it. */
export interface UrlRouter {
  currentRoute: { value: { path: string; hash: string; query: QueryRecord } }
  push(to: { query: Record<string, string | string[]>; hash?: string }): unknown
  replace(to: { query: Record<string, string | string[]>; hash?: string }): unknown
}

export interface UseUrlStateOptions {
  /** The app's router. Without it the composable reads and writes `window.location` and `history`. */
  router?: UrlRouter
  /** Quiet time before a `replace` write, in milliseconds; 250 by default. */
  debounce?: number
  /** Longest URL written, in characters; `urlBudget` by default. */
  budget?: number
  /** Called, instead of writing, when the URL would pass the budget. */
  onOverflow?: (length: number) => void
}

export interface SetOptions {
  /** Overrides the fields' own history, for example to push the search a person just submitted. */
  history?: HistoryMode
}

export interface UrlState<F extends Fields> {
  readonly schema: UrlSchema<F>
  /** The state of the URL with the changes still waiting for their write on top. */
  readonly state: Readonly<Ref<UrlStateOf<F>>>
  /** Changes fields; a value of `undefined` resets the field to its default. */
  set(patch: Partial<UrlStateOf<F>>, options?: SetOptions): void
  /** A writable ref of one field, for `v-model`. */
  model<K extends keyof F & string>(key: K): WritableComputedRef<UrlStateOf<F>[K]>
  /** Puts the given fields (all by default) back to their defaults. */
  reset(keys?: Array<keyof F & string>): void
  /** Writes what a debounce is still holding. */
  flush(): void
  /** True after a change was refused because the URL would pass the budget. */
  readonly overflow: Readonly<Ref<boolean>>
}

/** Fired on `window` after a write to the page's own URL, so other instances of the page re-read it. */
export const urlStateEvent = 'odh-url-state'

/**
 * The URL as the state of a view (docs/adr/0002). Reactive in both directions: the URL (typed, with
 * defaults) is read through the schema, and `set` writes it, pushing a history entry for a deliberate
 * step and replacing it, debounced, for a continuous change. Other parameters and the fragment stay.
 * With no `router` it works on the page's own URL and `popstate`, as a webcomponent has to.
 */
export function useUrlState<F extends Fields>(schema: UrlSchema<F>, options: UseUrlStateOptions = {}): UrlState<F> {
  const { router, debounce = 250, budget = urlBudget } = options
  const search = ref(typeof window === 'undefined' ? '' : window.location.search)
  const pending = shallowRef<Partial<UrlStateOf<F>>>({})
  const overflow = ref(false)
  let timer: ReturnType<typeof setTimeout> | undefined
  let pendingPath: string | undefined
  let written: string | undefined
  let generation = 0
  let chain: Promise<unknown> = Promise.resolve()

  const currentPath = () => (router ? router.currentRoute.value.path : window.location.pathname)
  const currentParams = () => toParams(router ? router.currentRoute.value.query : window.location.search)
  const currentHash = () => (router ? router.currentRoute.value.hash : window.location.hash)

  const fromUrl = computed(() => schema.read(router ? router.currentRoute.value.query : search.value))
  const state = computed<UrlStateOf<F>>(() => ({ ...fromUrl.value, ...pending.value }))

  function clearTimer() {
    if (timer) clearTimeout(timer)
    timer = undefined
  }

  function drop(sent: Partial<UrlStateOf<F>>) {
    const rest = { ...pending.value }
    for (const key of Object.keys(sent) as Array<keyof F & string>) if (rest[key] === sent[key]) delete rest[key]
    pending.value = rest
  }

  function write(patch: Partial<UrlStateOf<F>>, mode: HistoryMode): Promise<unknown> | undefined {
    const params = schema.write(patch, currentParams())
    const query = serialize(params)
    if (query === serialize(currentParams())) return undefined
    const hash = currentHash()
    const length = currentPath().length + query.length + hash.length + 1
    if (length > budget) {
      overflow.value = true
      options.onOverflow?.(length)
      return undefined
    }
    overflow.value = false
    written = query
    if (router) return Promise.resolve(router[mode]({ query: toQueryRecord(params), hash }))
    window.history[mode === 'push' ? 'pushState' : 'replaceState'](window.history.state, '', `${window.location.pathname}${query ? `?${query}` : ''}${hash}`)
    search.value = window.location.search
    window.dispatchEvent(new Event(urlStateEvent))
    return undefined
  }

  // Router navigations settle later than they start, so writes run one after the other, each reading the route its predecessor left.
  function commit(patch: Partial<UrlStateOf<F>>, mode: HistoryMode) {
    if (!router) {
      write(patch, mode)
      return drop(patch)
    }
    const issued = generation
    const run = () => (issued === generation ? write(patch, mode) : undefined)
    chain = chain.then(run, run).finally(() => drop(patch))
  }

  function flush() {
    clearTimer()
    const patch = pending.value
    const path = pendingPath
    pendingPath = undefined
    if (!Object.keys(patch).length) return
    if (path !== currentPath()) {
      pending.value = {}
      return
    }
    commit(patch, 'replace')
  }

  function set(patch: Partial<UrlStateOf<F>>, setOptions: SetOptions = {}) {
    const before = state.value
    const after = { ...before }
    for (const key of Object.keys(patch) as Array<keyof F & string>) after[key] = (patch[key] ?? schema.fields[key]!.default) as never
    const { changed, history } = schema.diff(before, after)
    if (!changed.length) return
    const changes = Object.fromEntries(changed.map((key) => [key, after[key]])) as Partial<UrlStateOf<F>>
    const mode = setOptions.history ?? history!
    if (mode === 'replace') {
      pending.value = { ...pending.value, ...changes }
      pendingPath ??= currentPath()
      clearTimer()
      timer = setTimeout(flush, debounce)
      return
    }
    flush()
    pending.value = { ...pending.value, ...changes }
    commit(changes, 'push')
  }

  function model<K extends keyof F & string>(key: K) {
    return computed<UrlStateOf<F>[K]>({
      get: () => state.value[key],
      set: (value) => set({ [key]: value } as Partial<UrlStateOf<F>>),
    })
  }

  function reset(keys?: Array<keyof F & string>) {
    set(Object.fromEntries((keys ?? (Object.keys(schema.fields) as Array<keyof F & string>)).map((key) => [key, undefined])) as Partial<UrlStateOf<F>>)
  }

  function sync() {
    clearTimer()
    pending.value = {}
    pendingPath = undefined
    search.value = window.location.search
  }

  if (router) {
    watch(
      () => router.currentRoute.value.query,
      (query) => {
        if (serialize(toParams(query)) === written) return
        generation++
        clearTimer()
        pending.value = {}
        pendingPath = undefined
      },
      { flush: 'sync' },
    )
  }
  if (!router && typeof window !== 'undefined') {
    const onOther = () => (search.value = window.location.search)
    window.addEventListener('popstate', sync)
    window.addEventListener(urlStateEvent, onOther)
    if (getCurrentScope()) {
      onScopeDispose(() => {
        window.removeEventListener('popstate', sync)
        window.removeEventListener(urlStateEvent, onOther)
      })
    }
  }
  if (getCurrentScope()) onScopeDispose(flush)

  return { schema, state, set, model, reset, flush, overflow }
}
