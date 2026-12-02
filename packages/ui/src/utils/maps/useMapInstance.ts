// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import { onBeforeUnmount, onMounted, ref, shallowRef } from 'vue'
import type { Ref } from 'vue'
import type { Map as MapLibreMap } from 'maplibre-gl'
import { attributionPlan, escapeText, hasOsmCredit, keepLinksInTab, osmCredit } from './attribution'
import type { AttributionOption } from './attribution'
import type { Position } from './types'

/** Quiet greyscale vector style without API key or request limits. */
export const defaultMapStyle = 'https://tiles.openfreemap.org/styles/positron'

export type MapStatus = 'loading' | 'ready' | 'error'

export type MapLibreModule = typeof import('maplibre-gl')

export interface MapInstanceOptions {
  style: string
  /** Where the map starts; the world, fitted to its box, without one. */
  center?: Position
  zoom?: number
  minZoom?: number
  maxZoom?: number
  attribution?: AttributionOption
  /** Strings of MapLibre's own controls (`NavigationControl.ZoomIn`, …). */
  locale?: Record<string, string>
}

export interface MapConfig {
  /** Style every map without its own `styleUrl` uses, such as a tile server the application's runtime configuration names; `defaultMapStyle` when absent. */
  styleUrl?: string
  /** URL of `maplibre-gl/dist/maplibre-gl-worker.mjs` as the host's bundler serves it. */
  workerUrl?: string
}

const config: MapConfig = {}

/**
 * Settings shared by every map, applied when the first map is created. maplibre-gl 6 starts its
 * worker from a file next to its own module, which a bundler that folds the library into a chunk
 * (Vite does, in dev and in build) no longer has: such a host passes the worker's URL here once,
 * `import workerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?url'`. The library cannot do it
 * itself, because a `?url` import inside a published package breaks Vite's dependency pre-bundling.
 */
export function configureMap(options: MapConfig) {
  Object.assign(config, options)
}

/** The style a map without a `styleUrl` of its own uses: the one set with `configureMap`, else `defaultMapStyle`. */
export function configuredMapStyle() {
  return config.styleUrl ?? defaultMapStyle
}

/**
 * Creates one MapLibre map in `container` once mounted and removes it on unmount, releasing the
 * WebGL context (browsers allow only a handful). The library is imported dynamically, so it is
 * a separate chunk and never evaluated on the server or by pages that show no map.
 */
export function useMapInstance(container: Ref<HTMLElement | undefined>, options: () => MapInstanceOptions) {
  const map = shallowRef<MapLibreMap>()
  const maplibre = shallowRef<MapLibreModule>()
  const status = ref<MapStatus>('loading')
  const failure = ref<string>()
  const styleHandlers: Array<(map: MapLibreMap, maplibre: MapLibreModule) => void> = []
  let styleLoaded = false
  let disposed = false
  let observer: ResizeObserver | undefined
  let releaseLinks: (() => void) | undefined

  /** Runs `handler` after every style load, now included when the style is already there: `setStyle` drops sources and layers. */
  function onStyleLoad(handler: (map: MapLibreMap, maplibre: MapLibreModule) => void) {
    styleHandlers.push(handler)
    if (styleLoaded && map.value && maplibre.value) handler(map.value, maplibre.value)
  }

  function setStyle(style: string) {
    if (!map.value) return
    styleLoaded = false
    map.value.setStyle(style)
  }

  onMounted(async () => {
    const element = container.value
    if (!element) return
    try {
      const module = await import('maplibre-gl')
      if (config.workerUrl) module.setWorkerUrl(config.workerUrl)
      if (disposed) return
      const { style, center, zoom, minZoom, maxZoom, locale, attribution } = options()
      const plan = attributionPlan(attribution)
      const instance = new module.Map({ container: element, style, center: center ?? [10, 30], zoom: zoom ?? 1, minZoom, maxZoom, locale, attributionControl: false })
      instance.addControl(new module.NavigationControl({ showCompass: false }), 'top-right')
      const controls = element.querySelector('.maplibregl-control-container')
      if (controls) releaseLinks = keepLinksInTab(controls)
      instance.on('style.load', () => {
        styleLoaded = true
        status.value = 'ready'
        for (const handler of styleHandlers) handler(instance, module)
      })
      // Tile and sprite errors are routine; only a style that never arrives leaves the map unusable.
      instance.on('error', (event) => {
        if (styleLoaded || status.value === 'error') return
        status.value = 'error'
        failure.value = event.error?.message
      })
      const control = () => new module.AttributionControl({ compact: plan.compact, customAttribution: plan.custom ? escapeText(plan.custom) : undefined })
      let attrib = control()
      instance.addControl(attrib, 'bottom-right')
      // MapLibre expands its compact control again on the first source and style updates, so the fold comes after the first idle, and again for a control made later.
      const fold = () => {
        const box = attributionContainer(element)
        box?.classList.remove('maplibregl-compact-show')
        box?.removeAttribute('open')
      }
      let foldTimer: ReturnType<typeof setTimeout> | undefined
      const applyFold = () => {
        if (plan.foldedAtStart) fold()
        if (plan.foldAfter && !foldTimer) foldTimer = setTimeout(fold, plan.foldAfter)
      }
      applyFold()
      // A style that leaves OpenStreetMap out of its attribution does not remove the credit: it is appended.
      const ensureCredit = () => {
        const box = attributionContainer(element)
        if (box && !hasOsmCredit(box)) {
          instance.removeControl(attrib)
          attrib = new module.AttributionControl({ compact: plan.compact, customAttribution: [...(plan.custom ? [escapeText(plan.custom)] : []), osmCredit] })
          instance.addControl(attrib, 'bottom-right')
        }
        applyFold()
      }
      instance.on('style.load', () => instance.once('idle', ensureCredit))
      maplibre.value = module
      map.value = instance
      if (typeof ResizeObserver !== 'undefined') {
        observer = new ResizeObserver(() => instance.resize())
        observer.observe(element)
      }
    } catch (error) {
      status.value = 'error'
      failure.value = error instanceof Error ? error.message : String(error)
    }
  })

  onBeforeUnmount(() => {
    disposed = true
    observer?.disconnect()
    releaseLinks?.()
    map.value?.remove()
    map.value = undefined
  })

  return { map, maplibre, status, failure, onStyleLoad, setStyle }
}

/** Width of an element, kept current by a ResizeObserver; 0 until measured. */
export function useElementWidth(element: Ref<HTMLElement | undefined>) {
  const width = ref(0)
  let observer: ResizeObserver | undefined
  onMounted(() => {
    if (!element.value || typeof ResizeObserver === 'undefined') return
    width.value = element.value.clientWidth
    observer = new ResizeObserver(([entry]) => {
      width.value = entry?.contentRect.width ?? 0
    })
    observer.observe(element.value)
  })
  onBeforeUnmount(() => observer?.disconnect())
  return width
}

const attributionContainer = (element: Element) => element.querySelector('.maplibregl-ctrl-attrib')
