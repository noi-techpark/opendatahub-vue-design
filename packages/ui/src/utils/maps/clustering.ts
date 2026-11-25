// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

// What `clustering` and `marker` resolve to once the number of layers on is known (MAP-202, 204).
import { bandedRadius, defaultBandHeight, defaultMaxBands, defaultRadiusMargin } from './bands'
import type { ClusterStrategy, MapClustering, MapMarker, MarkerShape } from './contract'
import { pinHeight, pinWidth } from './pinImage'

export const CLIENT_MAX_ZOOM = 14
export const TILE_MAX_ZOOM = 16

export interface ResolvedClustering {
  strategy: ClusterStrategy
  radius: number
  clientMaxZoom: number
  tileMaxZoom: number
  maxBands: number
  bandHeight: number
  marker: Required<MapMarker>
}

/** Cluster radius that avoids overlap for each marker shape, at size 1 (the lab's presets, 5.3.2). */
const shapeRadius: Record<MarkerShape, number> = { pin: Math.round(Math.hypot(pinWidth, pinHeight)), compact: 60, dot: 40 }

/** The radius below which a marker of this shape lets neighbours overlap: the preset radius of the shape, at its size. */
export const markerDiagonal = (marker: Required<MapMarker>) => Math.round(shapeRadius[marker.shape] * marker.size)

/**
 * The radius sent to a tile server for one source. Only the layers that can merge in the source
 * count: a multi-key source clusters its `keys` together, a source of one layer is not banded. It
 * does not follow which layers are switched on, so a toggle never changes a tile URL.
 */
export function tileRadius(clustering: MapClustering | undefined, marker: MapMarker | undefined, keyCount: number): number {
  const resolved = resolveClustering(clustering, marker, keyCount)
  return resolved.radius
}

export function resolveClustering(clustering: MapClustering | undefined, marker: MapMarker | undefined, layersOn: number): ResolvedClustering {
  const resolvedMarker = { shape: marker?.shape ?? 'pin', size: marker?.size ?? 1 }
  const strategy: ClusterStrategy = clustering?.strategy ?? (layersOn >= 2 ? 'merged' : 'per-layer')
  const maxBands = clustering?.maxBands ?? defaultMaxBands
  const bandHeight = clustering?.bandHeight ?? defaultBandHeight
  const banded = strategy === 'merged' && layersOn >= 2 && resolvedMarker.shape === 'pin'
  const derived = banded
    ? bandedRadius(layersOn, { maxBands, bandHeight, radiusMargin: clustering?.radiusMargin ?? defaultRadiusMargin })
    : Math.round(shapeRadius[resolvedMarker.shape] * resolvedMarker.size)
  return {
    strategy,
    radius: clustering?.radius ?? derived,
    clientMaxZoom: clustering?.maxZoom ?? CLIENT_MAX_ZOOM,
    tileMaxZoom: clustering?.maxZoom ?? TILE_MAX_ZOOM,
    maxBands,
    bandHeight,
    marker: resolvedMarker,
  }
}

/** A development warning when the radius lets markers of this shape overlap, else undefined. */
export function radiusWarning(resolved: ResolvedClustering): string | undefined {
  const diagonal = markerDiagonal(resolved.marker)
  if (resolved.radius >= diagonal) return undefined
  return `MapView: the cluster radius ${resolved.radius}px is below the diagonal of the "${resolved.marker.shape}" marker (${diagonal}px), so neighbouring markers and their counts overlap. Leave \`clustering.radius\` unset or raise it.`
}
