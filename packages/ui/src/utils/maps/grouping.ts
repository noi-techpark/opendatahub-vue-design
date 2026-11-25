// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

// Grouping is a contract, not a policy (MAP-210): the component renders the groups a page defines,
// by `parentId` or by a function. These helpers are two rules a page may use; neither is applied by
// default.
import type { MapGroup, MapGrouping, MapLayerFeature } from './contract'

/** Groups from `parentId`: a feature naming another feature's `id` joins that feature's group. */
export function groupByParentId(features: readonly MapLayerFeature[]): MapGroup[] {
  const known = new Set(features.map((feature) => feature.id))
  const groups = new Map<string, MapGroup>()
  for (const feature of features) {
    if (!feature.parentId) continue
    const group = groups.get(feature.parentId) ?? { id: feature.parentId, parent: known.has(feature.parentId) ? feature.parentId : undefined, children: [] }
    group.children.push(feature.id)
    groups.set(feature.parentId, group)
  }
  return [...groups.values()]
}

/** Groups features that share a coordinate (analytics-v2's rule): `epsilon` degrees apart still count as one place. */
export function groupByCoordinate(features: readonly MapLayerFeature[], { epsilon = 1e-6 }: { epsilon?: number } = {}): MapGroup[] {
  const cells = new Map<string, MapLayerFeature[]>()
  for (const feature of features) {
    if (feature.geometry.type !== 'Point') continue
    const [lng, lat] = feature.geometry.coordinates
    const key = `${Math.round(lng / epsilon)},${Math.round(lat / epsilon)}`
    cells.set(key, [...(cells.get(key) ?? []), feature])
  }
  return [...cells.entries()].filter(([, members]) => members.length > 1).map(([key, members]) => ({ id: `coordinate:${key}`, children: members.map((member) => member.id) }))
}

/** Groups features whose property `key` (the tile attribute `parent`, `parent_station`) names the id of another feature, or any shared value. */
export function groupByProperty(features: readonly MapLayerFeature[], key: string): MapGroup[] {
  const known = new Set(features.map((feature) => feature.id))
  const groups = new Map<string, MapGroup>()
  for (const feature of features) {
    const value = feature.properties[key]
    if (typeof value !== 'string' && typeof value !== 'number') continue
    const id = String(value)
    if (id === '' || id === feature.id) continue
    const group = groups.get(id) ?? { id, parent: known.has(id) ? id : undefined, children: [] }
    group.children.push(feature.id)
    groups.set(id, group)
  }
  return [...groups.values()]
}

/** The ids a group is made of: its children and its parent. */
export const membersOfGroup = (group: MapGroup): string[] => (group.parent && !group.children.includes(group.parent) ? [group.parent, ...group.children] : group.children)

/** Every group of the page: those the features name through `parentId` and those a `grouping` function returns. Without either, none; a set of fewer than two places is not a group. */
export function resolveGroups(features: readonly MapLayerFeature[], grouping?: MapGrouping): MapGroup[] {
  const groups = new Map<string, MapGroup>()
  for (const group of [...groupByParentId(features), ...(grouping ? grouping(features) : [])]) {
    const found = groups.get(group.id)
    if (!found) groups.set(group.id, { ...group, children: [...group.children] })
    else found.children.push(...group.children.filter((id) => !found.children.includes(id)))
  }
  return [...groups.values()].filter((group) => membersOfGroup(group).length >= 2)
}
