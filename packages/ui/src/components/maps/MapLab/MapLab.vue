<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: AGPL-3.0-or-later
-->

<script setup lang="ts">
// Prototype of the map requirements spec (docs/map/requirements.md, 5.3): the same mixed-layer data
// drawn with different cross-layer clustering policies and marker presets, to be judged side by side.
import { onBeforeUnmount, ref, watch } from 'vue'
import type { Map as MapLibreMap, Marker } from 'maplibre-gl'
import { useMapInstance } from '../../../utils/maps/useMapInstance'
import { tokenCss } from '../../../utils/maps/colors'
import { pinTheme } from '../../../utils/maps/pinImage'
import { labFeatures, layersFor } from './lab-data'
import { grownHeight, grownRadius, grownWidth, outline, pinTipShare, presetImages, presets } from './lab-pins'
import type { PresetId } from './lab-pins'

export type LabMode = 'per-layer' | 'per-layer-hide' | 'merged-ring' | 'merged-chips' | 'merged-pin'

const props = withDefaults(
  defineProps<{
    mode: LabMode
    preset?: PresetId
    /** Cluster radius in pixels; the preset's own when left out. */
    clusterRadius?: number
    title: string
    note?: string
    center?: [number, number]
    zoom?: number
    /** How many of the lab's layers to draw: three by default, five for the many-layers story. */
    layerCount?: number
  }>(),
  { preset: 'pin69', clusterRadius: undefined, note: undefined, center: () => [11.4, 46.65], zoom: 8, layerCount: 3 },
)
const emit = defineEmits<{ view: [center: [number, number], zoom: number] }>()

const root = ref<HTMLElement>()
const canvas = ref<HTMLElement>()
const { map, onStyleLoad } = useMapInstance(canvas, () => ({ style: 'https://tiles.openfreemap.org/styles/positron', center: props.center, zoom: props.zoom }))
const markers = new Map<string, { marker: Marker; key: string }>()
let colors: Record<string, string> = {}

const labLayers = layersFor(props.layerCount)
const features = labFeatures(props.layerCount)
const abbr = (n: number) => (n >= 10000 ? `${Math.round(n / 1000)}k` : n >= 1000 ? `${(n / 1000).toFixed(1)}k` : String(n))
const merged = () => props.mode === 'merged-ring' || props.mode === 'merged-chips' || props.mode === 'merged-pin'
const present = labLayers.map((layer) => ['case', ['>', ['get', layer.id], 0], 1, 0])
const layersPresent = ['+', ...present]

function clusterIcon(layerId: string, preset = presets[props.preset]) {
  const base = `${preset.id}|${layerId}|c`
  return preset.tiers === 1 ? `${base}1` : ['concat', base, ['step', ['get', 'point_count'], '1', 10, '2', 100, '3']]
}

function symbolLayout(icon: unknown, strict: boolean) {
  const preset = presets[props.preset]
  return {
    'icon-image': icon,
    'icon-anchor': 'center',
    'icon-offset': preset.imageOffset,
    'icon-allow-overlap': !strict,
    'icon-ignore-placement': !strict,
    'text-field': ['case', ['has', 'point_count'], ['get', 'point_count_abbreviated'], ''],
    'text-font': ['Noto Sans Regular'],
    'text-size': preset.textSize,
    'text-offset': preset.textOffset(),
    'text-allow-overlap': !strict,
    'text-ignore-placement': !strict,
    'symbol-sort-key': ['*', -1, ['coalesce', ['get', 'point_count'], 1]],
  }
}

function install(instance: MapLibreMap, maplibre: typeof import('maplibre-gl')) {
  const element = root.value!
  const theme = pinTheme(element)
  colors = Object.fromEntries(labLayers.map((layer) => [layer.id, tokenCss(layer.token, element)]))
  const preset = presets[props.preset]
  const radius = props.clusterRadius ?? (props.mode === 'merged-pin' ? grownRadius : preset.radius)
  const drawn = labLayers.map((layer) => ({ id: layer.id, letter: layer.letter, color: colors[layer.id]! }))
  for (const image of presetImages(preset, drawn, theme)) instance.addImage(image.id, image.data, { pixelRatio: image.ratio })
  const ink = tokenCss('ink', element)
  const paint = { 'text-color': ink }

  if (!merged()) {
    const strict = props.mode === 'per-layer-hide'
    for (const layer of labLayers) {
      const source = `s-${layer.id}`
      instance.addSource(source, {
        type: 'geojson',
        data: { type: 'FeatureCollection', features: features.filter((feature) => feature.properties.layer === layer.id) } as never,
        cluster: true,
        clusterRadius: radius,
        clusterMaxZoom: 14,
      })
      instance.addLayer({
        id: `sym-${layer.id}`,
        type: 'symbol',
        source,
        layout: symbolLayout(['case', ['has', 'point_count'], clusterIcon(layer.id), `${preset.id}|${layer.id}|s`], strict),
        paint,
      } as never)
    }
    return
  }

  const clusterProperties = Object.fromEntries(labLayers.map((layer) => [layer.id, ['+', ['case', ['==', ['get', 'layer'], layer.id], 1, 0]]]))
  instance.addSource('all', { type: 'geojson', data: { type: 'FeatureCollection', features } as never, cluster: true, clusterRadius: radius, clusterMaxZoom: 14, clusterProperties } as never)
  instance.addLayer({
    id: 'singles',
    type: 'symbol',
    source: 'all',
    filter: ['!', ['has', 'point_count']],
    layout: { ...symbolLayout(['concat', `${preset.id}|`, ['get', 'layer'], '|s'], false), 'text-field': '' },
    paint,
  } as never)
  const grown = props.mode === 'merged-pin'
  if (grown) {
    // A cluster of one layer is drawn exactly as today: that layer's pin with the count.
    const own = labLayers.reduceRight<unknown>((fallback, layer) => ['case', ['>', ['get', layer.id], 0], clusterIcon(layer.id), fallback], clusterIcon(labLayers[0]!.id))
    instance.addLayer({
      id: 'singles-cluster',
      type: 'symbol',
      source: 'all',
      filter: ['all', ['has', 'point_count'], ['==', layersPresent, 1]],
      layout: symbolLayout(own, false),
      paint,
    } as never)
  }
  instance.addLayer({ id: 'query', type: 'circle', source: 'all', filter: grown ? ['all', ['has', 'point_count'], ['>', layersPresent, 1]] : ['has', 'point_count'], paint: { 'circle-radius': 2, 'circle-opacity': 0.01 } } as never)
  const sync = () => syncMarkers(instance, maplibre)
  instance.on('idle', sync)
  instance.on('moveend', sync)
}

function counts(properties: Record<string, unknown>) {
  return labLayers.map((layer) => ({ layer, count: Number(properties[layer.id] ?? 0) })).filter((entry) => entry.count > 0)
}

function ringElement(properties: Record<string, unknown>) {
  const total = Number(properties.point_count)
  const size = total < 10 ? 40 : total < 100 ? 48 : 58
  const stroke = 9
  const r = (size - stroke) / 2
  const circumference = 2 * Math.PI * r
  let offset = 0
  const segments = counts(properties)
    .map(({ layer, count }) => {
      const length = (count / total) * circumference
      const out = `<circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="${colors[layer.id]}" stroke-width="${stroke}" stroke-dasharray="${length} ${circumference - length}" stroke-dashoffset="${-offset}" transform="rotate(-90 ${size / 2} ${size / 2})"/>`
      offset += length
      return out
    })
    .join('')
  const element = document.createElement('div')
  element.style.cssText = 'pointer-events:none;filter:drop-shadow(0 1px 2px rgba(0,0,0,.35))'
  element.innerHTML = `<svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" aria-hidden="true"><circle cx="${size / 2}" cy="${size / 2}" r="${size / 2 - 1}" fill="#fff"/>${segments}<circle cx="${size / 2}" cy="${size / 2}" r="${r - stroke / 2 + 1}" fill="#fff"/><text x="50%" y="50%" text-anchor="middle" dominant-baseline="central" font-size="12" font-family="sans-serif" fill="#111">${abbr(total)}</text></svg>`
  return element
}

function chipsElement(properties: Record<string, unknown>) {
  const element = document.createElement('div')
  element.style.cssText = 'pointer-events:none;display:flex;flex-direction:column;gap:2px;padding:3px;border-radius:10px;background:#fff;box-shadow:0 1px 3px rgba(0,0,0,.4);font:700 11px/1.2 sans-serif;color:#111'
  for (const { layer, count } of counts(properties).sort((a, b) => b.count - a.count)) {
    const chip = document.createElement('span')
    chip.style.cssText = `display:flex;justify-content:space-between;gap:6px;padding:1px 6px;border-radius:7px;background:${colors[layer.id]}`
    const letter = document.createElement('span')
    letter.textContent = layer.letter
    const value = document.createElement('span')
    value.textContent = abbr(count)
    chip.append(letter, value)
    element.append(chip)
  }
  return element
}

function grownElement(properties: Record<string, unknown>) {
  const entries = counts(properties).sort((a, b) => b.count - a.count)
  // Up to three rows; with more layers the third row reads "+N" for the layers beyond the top two.
  const rows = entries.length > 3 ? [...entries.slice(0, 2), { more: entries.length - 2 }] : entries
  const element = document.createElement('div')
  const surface = 'rgb(255,255,255)'
  element.style.cssText = `pointer-events:none;width:${grownWidth}px;height:${grownHeight}px;filter:drop-shadow(0 4px 2px rgba(0,0,0,.25))`
  const headX = (34.5 / 69) * grownWidth
  const headY = (30.5 / 76) * grownHeight
  const chips = rows
    .map((row) => {
      if ('more' in row) return `<span style="display:flex;justify-content:center;padding:1px 4px;border-radius:6px;background:#e7e7e7">+${row.more}</span>`
      return `<span style="display:flex;justify-content:space-between;gap:5px;padding:1px 5px;border-radius:6px;background:${colors[row.layer.id]}"><span>${row.layer.letter}</span><span>${abbr(row.count)}</span></span>`
    })
    .join('')
  element.innerHTML = `<svg width="${grownWidth}" height="${grownHeight}" viewBox="0 0 69 76" aria-hidden="true"><path d="${outline}" fill="${surface}"/></svg><div style="position:absolute;left:${headX - 27}px;top:${headY - (rows.length * 16.5) / 2}px;width:54px;display:flex;flex-direction:column;gap:1.5px;font:700 10px/13px sans-serif;color:#111">${chips}</div>`
  element.title = entries.map(({ layer, count }) => `${layer.label} ${count}`).join(', ')
  return element
}

function syncMarkers(instance: MapLibreMap, maplibre: typeof import('maplibre-gl')) {
  const seen = new Set<string>()
  for (const feature of instance.queryRenderedFeatures({ layers: ['query'] })) {
    const properties = feature.properties as Record<string, unknown>
    const [lng, lat] = (feature.geometry as unknown as { coordinates: [number, number] }).coordinates
    const key = `${lng.toFixed(5)},${lat.toFixed(5)},${properties.point_count}`
    seen.add(key)
    if (markers.has(key)) continue
    const element = props.mode === 'merged-ring' ? ringElement(properties) : props.mode === 'merged-pin' ? grownElement(properties) : chipsElement(properties)
    const marker = new maplibre.Marker(props.mode === 'merged-pin' ? { element, anchor: 'bottom', offset: [0, grownHeight * pinTipShare] } : { element, anchor: 'center' }).setLngLat([lng, lat]).addTo(instance)
    markers.set(key, { marker, key })
  }
  for (const [key, entry] of markers)
    if (!seen.has(key)) {
      entry.marker.remove()
      markers.delete(key)
    }
}

onStyleLoad((instance, maplibre) => {
  install(instance, maplibre)
  instance.on('move', (event) => {
    if (!(event as { originalEvent?: unknown }).originalEvent) return
    const center = instance.getCenter()
    emit('view', [center.lng, center.lat], instance.getZoom())
  })
})

watch(
  () => [props.center, props.zoom] as const,
  ([center, zoom]) => {
    const instance = map.value
    if (!instance) return
    const here = instance.getCenter()
    if (Math.abs(here.lng - center[0]) < 1e-6 && Math.abs(here.lat - center[1]) < 1e-6 && Math.abs(instance.getZoom() - zoom) < 1e-6) return
    instance.jumpTo({ center, zoom })
  },
)

onBeforeUnmount(() => {
  for (const { marker } of markers.values()) marker.remove()
  markers.clear()
})
</script>

<template>
  <div
    ref="root"
    class="relative h-full min-h-80 w-full overflow-hidden rounded-control border border-line bg-surface-muted"
  >
    <div
      ref="canvas"
      class="absolute inset-0"
    />
    <div class="pointer-events-none absolute left-2 top-2 z-10 max-w-[70%] rounded-control border border-line bg-surface px-2 py-1 text-body-sm">
      <strong>{{ title }}</strong>
      <span
        v-if="note"
        class="block text-ink-muted"
      >{{ note }}</span>
    </div>
  </div>
</template>
