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
  /** The state of the URL itself, without the changes still waiting for their write: what a navigation or a refused write left. */
  readonly committed: Readonly<Ref<UrlStateOf<F>>>
  /** Changes fields; a value of `undefined` resets the field to its default. */
  set(patch: Partial<UrlStateOf<F>>, options?: SetOptions): void
  /** A writable ref of one field, for `v-model`. */
  model<K extends keyof F & string>(key: K): WritableComputedRef<UrlStateOf<F>[K]>
  /** Puts the given fields (all by default) back to their defaults. */
  reset(keys?: Array<keyof F & string>): void
  /** Writes what a debounce is still holding. */
  flush(): void
  /** True after a change was refused because the URL would pass the budget, and while the URL is still over it. */
  readonly overflow: Readonly<Ref<boolean>>
}

/** Fired on `window` after a write to the page's own URL, so other instances of the page re-read it. */
export const urlStateEvent = 'odh-url-state'

interface Queued<S> {
  patch: Partial<S>
  /** The raw values this write set for the parameters it changed, so only it clears them. */
  wrote: Map<string, string>
}

// One writer per router: two views of a page (a list and a map, say) must not each build a query from the route the other has not finished writing.
const writers = new WeakMap<object, Promise<unknown>>()

// The instances of one router (or of the page, without one), so a push can first write what every one of them holds.
const peers = new WeakMap<object, Set<() => void>>()

const rawOf = (params: URLSearchParams, name: string) => JSON.stringify(params.getAll(name))

/**
 * The URL as the state of a view (docs/adr/0002). Reactive in both directions: the URL (typed, with
 * defaults) is read through the schema, and `set` writes it, pushing a history entry for a deliberate
 * step and replacing it, debounced, for a continuous change. Other parameters and the fragment stay.
 * With no `router` it works on the page's own URL and `popstate`; that form is for a host without a
 * router, and a host with one mirrors the element's `state` events through its own `useUrlState`.
 *
 * The state shows a change as soon as it is `set`. A change waits in two places until the URL has it: the
 * writes already handed to the router, and the debounced replace. A change of the URL by anyone else
 * cancels what waits for the same parameter and nothing else.
 */
export function useUrlState<F extends Fields>(schema: UrlSchema<F>, options: UseUrlStateOptions = {}): UrlState<F> {
  type S = UrlStateOf<F>
  const { router, debounce = 250, budget = urlBudget } = options
  const keys = Object.keys(schema.fields) as Array<keyof F & string>
  const search = ref(typeof window === 'undefined' ? '' : window.location.search)
  const pending = shallowRef<Partial<S>>({})
  const queued = shallowRef<Array<Queued<S>>>([])
  const overflow = ref(false)
  let timer: ReturnType<typeof setTimeout> | undefined
  let pendingPath: string | undefined

  const currentPath = () => (router ? router.currentRoute.value.path : window.location.pathname)
  const currentParams = () => toParams(router ? router.currentRoute.value.query : window.location.search)
  const currentHash = () => (router ? router.currentRoute.value.hash : window.location.hash)

  // What each own parameter held when the URL was last looked at, and what this instance wrote and is waiting to see.
  const seen = new Map<string, string>()
  const written = new Map<string, string>()
  const remember = (params: URLSearchParams) => keys.forEach((key) => seen.set(schema.nameOf(key), rawOf(params, schema.nameOf(key))))
  if (router || typeof window !== 'undefined') remember(currentParams())

  const fromUrl = computed(() => schema.read(router ? router.currentRoute.value.query : search.value))
  const state = computed<S>(() => {
    let current = fromUrl.value
    for (const { patch } of queued.value) current = { ...current, ...patch }
    return { ...current, ...pending.value }
  })

  function clearTimer() {
    if (timer) clearTimeout(timer)
    timer = undefined
  }

  function cancel(key: keyof F & string) {
    if (key in pending.value) {
      const rest = { ...pending.value }
      delete rest[key]
      pending.value = rest
      if (!Object.keys(rest).length) clearTimer()
    }
    for (const entry of queued.value) delete entry.patch[key]
    queued.value = [...queued.value]
  }

  function urlChanged(params: URLSearchParams) {
    if (overflow.value) overflow.value = currentPath().length + serialize(params).length + currentHash().length + 1 > budget
    for (const key of keys) {
      const name = schema.nameOf(key)
      const now = rawOf(params, name)
      if (now === seen.get(name)) continue
      seen.set(name, now)
      if (written.get(name) === now) written.delete(name)
      else cancel(key)
    }
  }

  function write(entry: Queued<S>, mode: HistoryMode): Promise<unknown> | undefined {
    const { patch } = entry
    const before = currentParams()
    const params = schema.write(patch, before)
    const query = serialize(params)
    if (query === serialize(before)) return undefined
    const hash = currentHash()
    const base = currentPath().length + hash.length + 1
    const length = base + query.length
    // A write that does not lengthen an over-budget URL is how the person gets back under it.
    if (length > budget && length > base + serialize(before).length) {
      overflow.value = true
      options.onOverflow?.(length)
      return undefined
    }
    overflow.value = length > budget
    if (router) {
      for (const key of Object.keys(patch)) {
        const name = schema.nameOf(key as keyof F & string)
        const after = rawOf(params, name)
        if (after === seen.get(name)) continue
        written.set(name, after)
        entry.wrote.set(name, after)
      }
      return Promise.resolve(router[mode]({ query: toQueryRecord(params), hash }))
    }
    window.history[mode === 'push' ? 'pushState' : 'replaceState'](window.history.state, '', `${window.location.pathname}${query ? `?${query}` : ''}${hash}`)
    search.value = window.location.search
    remember(params)
    window.dispatchEvent(new Event(urlStateEvent))
    return undefined
  }

  function enqueue(patch: Partial<S>, mode: HistoryMode, path: string | undefined) {
    const entry: Queued<S> = { patch: { ...patch }, wrote: new Map() }
    const run = () => (path === currentPath() && Object.keys(entry.patch).length ? write(entry, mode) : undefined)
    if (!router) {
      run()
      return
    }
    queued.value = [...queued.value, entry]
    const next = (writers.get(router) ?? Promise.resolve()).then(run, run)
    writers.set(router, next.catch(() => undefined))
    void next
      .catch(() => undefined)
      .finally(() => {
        queued.value = queued.value.filter((other) => other !== entry)
        for (const [name, value] of entry.wrote) if (written.get(name) === value) written.delete(name)
      })
  }

  function flush() {
    clearTimer()
    const patch = pending.value
    const path = pendingPath
    pending.value = {}
    pendingPath = undefined
    if (Object.keys(patch).length && path === currentPath()) enqueue(patch, 'replace', path)
  }

  function set(patch: Partial<S>, setOptions: SetOptions = {}) {
    const before = state.value
    const after = { ...before }
    for (const key of Object.keys(patch) as Array<keyof F & string>) after[key] = (patch[key] ?? schema.fields[key]!.default) as never
    const { changed, history } = schema.diff(before, after)
    if (!changed.length) return
    const changes = Object.fromEntries(changed.map((key) => [key, after[key]])) as Partial<S>
    if ((setOptions.history ?? history!) === 'replace') {
      pending.value = { ...pending.value, ...changes }
      pendingPath ??= currentPath()
      clearTimer()
      timer = setTimeout(flush, debounce)
      return
    }
    const rest = { ...pending.value }
    for (const key of changed) delete rest[key]
    pending.value = rest
    for (const flushPeer of group) flushPeer()
    enqueue(changes, 'push', currentPath())
  }

  function model<K extends keyof F & string>(key: K) {
    return computed<S[K]>({
      get: () => state.value[key],
      set: (value) => set({ [key]: value } as Partial<S>),
    })
  }

  function reset(which?: Array<keyof F & string>) {
    set(Object.fromEntries((which ?? keys).map((key) => [key, undefined])) as Partial<S>)
  }

  const group = peers.get(router ?? globalThis) ?? new Set<() => void>()
  peers.set(router ?? globalThis, group)
  group.add(flush)

  const reread = () => {
    search.value = window.location.search
    urlChanged(currentParams())
  }
  if (router) {
    watch(() => router.currentRoute.value.query, () => urlChanged(currentParams()), { flush: 'sync' })
  } else if (typeof window !== 'undefined') {
    window.addEventListener('popstate', reread)
    window.addEventListener(urlStateEvent, reread)
    if (getCurrentScope()) {
      onScopeDispose(() => {
        window.removeEventListener('popstate', reread)
        window.removeEventListener(urlStateEvent, reread)
      })
    }
  }
  if (getCurrentScope()) {
    onScopeDispose(() => {
      flush()
      group.delete(flush)
    })
  }

  return { schema, state, committed: fromUrl, set, model, reset, flush, overflow }
}
