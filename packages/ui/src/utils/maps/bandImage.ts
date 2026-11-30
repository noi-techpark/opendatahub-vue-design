// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

// The banded pin on a canvas, for MapLibre's image store. One image per layer set, count and order:
// the cluster's `icon-image` expression names the image from the counts the source carries, and the
// scene draws it when MapLibre asks for it.
import { abbreviate, bandGeometry, bandRows, bandsFor, bandText, discCenterX, discCenterY, discRadius, splitY, headTop, defaultBandHeight, defaultMaxBands } from './bands'
import type { BandEntry, BandRow } from './bands'
import { countPatch, drawPin, outline, pinHeight, pinWidth, shadowed } from './pinImage'
import type { PinTheme } from './pinImage'
import { drawSymbol, symbolOf } from './symbols'
import { MAX_JSON } from './tiles'

const SEAM = 0.4

/** The layers of one banded-pin family, indexed as the counts in the image id are. */
export interface BandSet {
  layers: Array<{ id: string; letter: string; color: string }>
  maxBands: number
  bandHeight: number
}

export const bandsPrefix = 'bands'
export const bandsJsonPrefix = 'bandsjson'

export const bandsImageId = (setKey: string, counts: readonly number[]) => `${bandsPrefix}|${setKey}|${counts.join(',')}`

export interface ParsedBands {
  entries: BandEntry[]
  /** The cluster's own total, when the id carries it: a server cluster whose `counts` name no known layer is drawn as a plain pin with it. */
  total?: number
}

/** Longest `counts` text that is put into an image name; geo-api bounds it at 15,101 characters (100 keys of 128), a longer one is not read (MAP-1300). */
export const MAX_COUNTS = 16_000

export const bandsJsonImageId = (setKey: string, total: number, counts: string) => `${bandsJsonPrefix}|${setKey}|${total}|${counts}`

/** The entries an image id stands for, or undefined when the id is not a bands id or names an unknown set. */
export function parseBandsImageId(id: string, sets: ReadonlyMap<string, BandSet>): ParsedBands | undefined {
  const [head, setKey = '', ...rest] = id.split('|')
  const set = sets.get(setKey)
  if (!set || (head !== bandsPrefix && head !== bandsJsonPrefix)) return undefined
  let payload = rest.join('|')
  let counts: number[]
  let total: number | undefined
  if (head === bandsPrefix) counts = payload.split(',').map(Number)
  else {
    total = Number(rest[0])
    payload = rest.slice(1).join('|')
    if (!Number.isFinite(total) || payload.length > Math.min(MAX_COUNTS, MAX_JSON)) return undefined
    let parsed: unknown
    try {
      parsed = JSON.parse(payload)
    } catch {
      return undefined
    }
    if (!parsed || typeof parsed !== 'object') return undefined
    counts = set.layers.map((layer) => Number((parsed as Record<string, unknown>)[layer.id]) || 0)
  }
  if (counts.length !== set.layers.length || counts.some((n) => !Number.isFinite(n) || n < 0)) return undefined
  return { entries: set.layers.map((layer, index) => ({ letter: layer.letter, color: layer.color, layerId: layer.id, count: counts[index]! })), total }
}

/** Path of the head, the disc with the straight section inserted, for clipping the bands. */
function headPath(extra: number) {
  const path = new Path2D()
  path.arc(discCenterX, discCenterY, discRadius, Math.PI, Math.PI * 2)
  path.arc(discCenterX, discCenterY + extra, discRadius, 0, Math.PI)
  path.closePath()
  return path
}

/** Calls `paint` for the pin's top and bottom halves, clipped at the widest line and the bottom half moved down by `extra`, and `middle` for the straight section between them. */
function bodyParts(ctx: CanvasRenderingContext2D, extra: number, paint: (path: Path2D) => void, middle: (top: number, bottom: number) => void) {
  const body = new Path2D(outline)
  ctx.save()
  ctx.beginPath()
  ctx.rect(0, 0, pinWidth, splitY + SEAM)
  ctx.clip()
  paint(body)
  ctx.restore()
  if (extra) middle(splitY - SEAM, splitY + extra + SEAM)
  ctx.save()
  ctx.translate(0, extra)
  ctx.beginPath()
  ctx.rect(0, splitY - SEAM, pinWidth, pinHeight)
  ctx.clip()
  paint(body)
  ctx.restore()
}

/** The focus ring of a pin that is `extra` units taller than today's. */
export function drawRing(extra: number, theme: PinTheme, ratio: number): ImageData | undefined {
  if (typeof document === 'undefined') return undefined
  const canvas = document.createElement('canvas')
  canvas.width = Math.ceil(pinWidth * ratio)
  canvas.height = Math.ceil((pinHeight + extra) * ratio)
  const ctx = canvas.getContext('2d', { willReadFrequently: true })
  if (!ctx) return undefined
  ctx.scale(ratio, ratio)
  ctx.lineWidth = 3
  ctx.strokeStyle = theme.focus
  bodyParts(
    ctx,
    extra,
    (path) => ctx.stroke(path),
    (top, bottom) => ctx.stroke(new Path2D(`M4 ${top}V${bottom}M65 ${top}V${bottom}`)),
  )
  return ctx.getImageData(0, 0, canvas.width, canvas.height)
}

/** A band's text centred on `x`: the layer's letter and count, or, for a layer with a symbol, the symbol and the count beside it. */
function drawBandText(ctx: CanvasRenderingContext2D, row: BandRow, x: number, middle: number, font: number) {
  ctx.textBaseline = 'middle'
  const symbol = row.more ? undefined : symbolOf(row.entry!.letter)
  if (!symbol) {
    ctx.textAlign = 'center'
    ctx.fillText(bandText(row), x, middle + 0.5)
    return
  }
  const count = abbreviate(row.entry!.count)
  const size = font + 2
  const gap = 2
  const left = x - (size + gap + ctx.measureText(count).width) / 2
  drawSymbol(ctx, symbol, left + size / 2, middle, size)
  ctx.textAlign = 'left'
  ctx.fillText(count, left + size + gap, middle + 0.5)
}

/** Height beyond today's pin that a banded pin of these entries has. */
export function extraOf(entries: readonly BandEntry[], maxBands = defaultMaxBands, bandHeight = defaultBandHeight) {
  const layers = entries.filter((entry) => entry.count > 0).length
  return layers < 2 ? 0 : bandGeometry(bandsFor(layers, maxBands), bandHeight).extra
}

/** Today's pin with the total when one layer holds the whole cluster; the banded pin from two layers on. */
export function drawBands(entries: readonly BandEntry[], theme: PinTheme, ratio: number, maxBands = defaultMaxBands, bandHeight = defaultBandHeight, knownTotal?: number): ImageData | undefined {
  const present = entries.filter((entry) => entry.count > 0)
  const total = knownTotal ?? present.reduce((sum, entry) => sum + entry.count, 0)
  if (present.length < 2) return drawPin({ state: 'normal', color: present[0]?.color ?? '', initial: present[0]?.letter ?? '', count: abbreviate(total) }, theme, ratio)
  const rows = bandRows(present, maxBands)
  const { extra, height, band, font } = bandGeometry(rows.length, bandHeight)
  return shadowed(
    (ctx) => {
      ctx.fillStyle = theme.surface
      bodyParts(
        ctx,
        extra,
        (path) => ctx.fill(path),
        (top, bottom) => ctx.fillRect(4, top, 61, bottom - top),
      )
      ctx.save()
      ctx.clip(headPath(extra))
      rows.forEach((row, index) => {
        const y = headTop + index * band
        ctx.fillStyle = row.more ? theme.dimmed : row.entry!.color || theme.neutral
        ctx.fillRect(9, y, 52, band + (index === rows.length - 1 ? 1 : 0))
        if (index) {
          ctx.fillStyle = theme.surface
          ctx.fillRect(9, y - 0.4, 52, 0.8)
        }
        ctx.fillStyle = theme.letter
        ctx.font = `700 ${font}px ${theme.font}`
        drawBandText(ctx, row, pinWidth / 2, y + band / 2, font)
      })
      ctx.restore()
      ctx.save()
      ctx.translate(0, extra)
      ctx.fillStyle = theme.surface
      ctx.fill(new Path2D(countPatch))
      ctx.fillStyle = theme.ink
      ctx.font = `400 10px ${theme.font}`
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.fillText(abbreviate(total), pinWidth / 2, pinHeight * 0.65)
      ctx.restore()
    },
    pinWidth,
    height,
    ratio,
    'normal',
  )
}
