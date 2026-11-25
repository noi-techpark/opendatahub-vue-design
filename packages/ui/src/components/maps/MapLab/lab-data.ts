// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

// Prototype data for the map lab: three layers over South Tyrol that overlap in the towns, so every
// cross-layer clustering option has something to decide. Seeded, so every run draws the same map.
export interface LabLayer {
  id: string
  letter: string
  token: string
  label: string
}

export const labLayers: LabLayer[] = [
  { id: 'acc', letter: 'A', token: 'map-kind-5', label: 'Accommodation' },
  { id: 'park', letter: 'P', token: 'map-kind-1', label: 'Parking' },
  { id: 'bike', letter: 'B', token: 'map-kind-3', label: 'Bike sharing' },
  { id: 'chg', letter: 'E', token: 'map-kind-4', label: 'Charging station' },
  { id: 'shop', letter: 'S', token: 'map-kind-2', label: 'Shops' },
  { id: 'cul', letter: 'C', token: 'map-kind-6', label: 'Culture' },
  { id: 'med', letter: 'M', token: 'map-kind-8', label: 'Medical' },
  { id: 'toi', letter: 'T', token: 'map-kind-7', label: 'Toilets' },
]

/** The first `count` layers; the lab's default is three, the stories on four and more layers use five. */
export const layersFor = (count: number) => labLayers.slice(0, count)

const towns: Array<{ name: string; lng: number; lat: number; sigma: number; weight: number }> = [
  { name: 'Bolzano', lng: 11.355, lat: 46.498, sigma: 0.03, weight: 5 },
  { name: 'Merano', lng: 11.159, lat: 46.669, sigma: 0.025, weight: 3 },
  { name: 'Bressanone', lng: 11.657, lat: 46.716, sigma: 0.02, weight: 2 },
  { name: 'Brunico', lng: 11.936, lat: 46.796, sigma: 0.02, weight: 2 },
  { name: 'Ortisei', lng: 11.672, lat: 46.575, sigma: 0.015, weight: 2 },
  { name: 'Vipiteno', lng: 11.431, lat: 46.897, sigma: 0.015, weight: 1 },
]

function rng(seed: number) {
  let state = seed >>> 0
  return () => {
    state = (state + 0x6d2b79f5) >>> 0
    let t = state
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function gauss(random: () => number) {
  return Math.sqrt(-2 * Math.log(random() || 1e-9)) * Math.cos(2 * Math.PI * random())
}

interface Spec {
  layer: string
  count: number
  spread: number
  townShare: number
  onlyIn?: string[]
}

const specs: Spec[] = [
  { layer: 'acc', count: 1400, spread: 1, townShare: 0.65 },
  { layer: 'park', count: 260, spread: 1, townShare: 0.9 },
  { layer: 'bike', count: 90, spread: 0.8, townShare: 1, onlyIn: ['Bolzano', 'Merano', 'Bressanone'] },
  { layer: 'chg', count: 120, spread: 0.9, townShare: 0.95 },
  { layer: 'shop', count: 300, spread: 0.7, townShare: 1 },
  { layer: 'cul', count: 160, spread: 0.8, townShare: 1 },
  { layer: 'med', count: 140, spread: 0.8, townShare: 1 },
  { layer: 'toi', count: 110, spread: 0.8, townShare: 1 },
]

export function labFeatures(layerCount = 3) {
  const features: Array<{ type: 'Feature'; id: string; properties: { id: string; layer: string }; geometry: { type: 'Point'; coordinates: [number, number] } }> = []
  specs.slice(0, layerCount).forEach((spec, index) => {
    const random = rng(1000 + index)
    const pool = spec.onlyIn ? towns.filter((town) => spec.onlyIn!.includes(town.name)) : towns
    const total = pool.reduce((sum, town) => sum + town.weight, 0)
    for (let i = 0; i < spec.count; i++) {
      let lng: number
      let lat: number
      if (random() < spec.townShare) {
        let pick = random() * total
        const town = pool.find((candidate) => (pick -= candidate.weight) <= 0) ?? pool[0]!
        lng = town.lng + gauss(random) * town.sigma * spec.spread * 1.4
        lat = town.lat + gauss(random) * town.sigma * spec.spread
      } else {
        lng = 10.5 + random() * 1.7
        lat = 46.35 + random() * 0.65
      }
      const id = `${spec.layer}-${i}`
      features.push({ type: 'Feature', id, properties: { id, layer: spec.layer }, geometry: { type: 'Point', coordinates: [Number(lng.toFixed(5)), Number(lat.toFixed(5))] } })
    }
  })
  return features
}
