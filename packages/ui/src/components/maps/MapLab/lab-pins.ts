// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

// Marker presets of the map lab. A preset is the marker's look (pin, compact pin, dot) and the
// cluster radius that keeps two of them from overlapping; both are plain data so a component prop can
// carry them. Images are drawn once per layer; counts are text layers over them.
import { drawPin, pinHeight, pinOffset, pinWidth } from '../../../utils/maps/pinImage'
import type { PinTheme } from '../../../utils/maps/pinImage'

export type PresetId = 'pin69' | 'pin40' | 'dot'

export interface Preset {
  id: PresetId
  label: string
  /** Cluster radius in pixels that the preset needs so neighbouring markers do not overlap. */
  radius: number
  /** Image offset from the coordinate, in pixels. */
  imageOffset: [number, number]
  /** Count text offset from the coordinate, in ems of `textSize`. */
  textOffset: (tier?: number) => [number, number]
  textSize: number
  /** Cluster images by count tier: 1 means one image for every count. */
  tiers: number
}

export const outline =
  'M54.8432 53.2249C61.0773 47.6404 65 39.5283 65 30.5C65 13.6553 51.3447 0 34.5 0C17.6553 0 4 13.6553 4 30.5C4 39.5283 7.92275 47.6404 14.1568 53.2249C14.1776 53.246 14.1984 53.2669 14.2194 53.2879L24.591 63.6595C30.0636 69.1321 38.9364 69.1321 44.409 63.6595L54.7806 53.2879C54.8016 53.2669 54.8224 53.246 54.8432 53.2249Z'
const disc =
  'M59.4324 30.7162C59.4324 44.3666 48.3666 55.4324 34.7162 55.4324C21.0658 55.4324 10 44.3666 10 30.7162C10 17.0658 21.0658 6 34.7162 6C48.3666 6 59.4324 17.0658 59.4324 30.7162Z'

const compactScale = 0.58
const compactWidth = Math.round(pinWidth * compactScale)
const compactHeight = Math.round(pinHeight * compactScale)
const compactOffsetY = -Math.round(compactHeight * 0.4)
const compactTextSize = 12
const compactDiscShift = -0.17 * compactHeight - 2
/** The pin grown to hold stacked layer chips where several layers share a cluster: today's pin outline at 1.25x. */
export const grownScale = 1.25
export const grownWidth = Math.round(pinWidth * grownScale)
export const grownHeight = Math.round(pinHeight * grownScale)
/** Cluster radius that keeps grown pins apart: their diagonal. */
export const grownRadius = Math.round(Math.hypot(grownWidth, grownHeight))
/** The pin's tip sits above the image's bottom edge by this share of its height (path y 69.5 of 76). */
export const pinTipShare = (pinHeight - 69.5) / pinHeight

const dotSizes = [28, 36, 46]

export const presets: Record<PresetId, Preset> = {
  pin69: {
    id: 'pin69',
    label: 'Pin 69x76',
    radius: Math.ceil(Math.hypot(pinWidth, pinHeight)),
    imageOffset: pinOffset,
    textOffset: () => [0, (pinHeight * 0.65 - pinHeight / 2 + pinOffset[1]) / 10],
    textSize: 10,
    tiers: 1,
  },
  pin40: {
    id: 'pin40',
    label: `Pin ${compactWidth}x${compactHeight}`,
    radius: Math.ceil(Math.hypot(compactWidth, compactHeight)),
    imageOffset: [0, compactOffsetY],
    textOffset: () => [0, (compactOffsetY + compactDiscShift) / compactTextSize],
    textSize: compactTextSize,
    tiers: 1,
  },
  dot: {
    id: 'dot',
    label: 'Dot and count bubble',
    radius: 40,
    imageOffset: [0, 0],
    textOffset: () => [0, 0],
    textSize: 12,
    tiers: 3,
  },
}

export interface LabImage {
  id: string
  data: ImageData
  ratio: number
}

const ratio = 2

function surface(width: number, height: number, draw: (ctx: CanvasRenderingContext2D) => void): ImageData {
  const canvas = document.createElement('canvas')
  canvas.width = width * ratio
  canvas.height = height * ratio
  const ctx = canvas.getContext('2d', { willReadFrequently: true })!
  ctx.scale(ratio, ratio)
  draw(ctx)
  return ctx.getImageData(0, 0, canvas.width, canvas.height)
}

function compactPin(color: string, letter: string, theme: PinTheme): ImageData {
  const width = compactWidth + 8
  const height = compactHeight + 10
  return surface(width, height, (ctx) => {
    ctx.shadowColor = 'rgba(0, 0, 0, 0.25)'
    ctx.shadowBlur = 3
    ctx.shadowOffsetY = 3
    ctx.save()
    ctx.translate(4, 3)
    ctx.scale(compactScale, compactScale)
    ctx.fillStyle = theme.surface
    ctx.fill(new Path2D(outline))
    ctx.shadowColor = 'transparent'
    ctx.fillStyle = color
    ctx.fill(new Path2D(disc))
    ctx.restore()
    if (letter) {
      ctx.fillStyle = theme.ink
      ctx.font = `700 14px ${theme.font}`
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.fillText(letter, width / 2, 3 + compactHeight * 0.33)
    }
  })
}

function dot(color: string, diameter: number, theme: PinTheme): ImageData {
  const size = diameter + 8
  return surface(size, size, (ctx) => {
    ctx.shadowColor = 'rgba(0, 0, 0, 0.3)'
    ctx.shadowBlur = 3
    ctx.shadowOffsetY = 1.5
    ctx.beginPath()
    ctx.arc(size / 2, size / 2, diameter / 2, 0, Math.PI * 2)
    ctx.fillStyle = theme.surface
    ctx.fill()
    ctx.shadowColor = 'transparent'
    ctx.beginPath()
    ctx.arc(size / 2, size / 2, diameter / 2 - 2.5, 0, Math.PI * 2)
    ctx.fillStyle = color
    ctx.fill()
  })
}

export function presetImages(preset: Preset, layers: Array<{ id: string; letter: string; color: string }>, theme: PinTheme): LabImage[] {
  const images: LabImage[] = []
  for (const layer of layers) {
    const key = `${preset.id}|${layer.id}`
    if (preset.id === 'pin69') {
      const single = drawPin({ state: 'normal', color: layer.color, initial: layer.letter, count: '1' }, theme, ratio)
      const cluster = drawPin({ state: 'normal', color: layer.color, initial: layer.letter, count: '' }, theme, ratio)
      if (single) images.push({ id: `${key}|s`, data: single, ratio })
      if (cluster) images.push({ id: `${key}|c1`, data: cluster, ratio })
    } else if (preset.id === 'pin40') {
      images.push({ id: `${key}|s`, data: compactPin(layer.color, layer.letter, theme), ratio })
      images.push({ id: `${key}|c1`, data: compactPin(layer.color, '', theme), ratio })
    } else {
      images.push({ id: `${key}|s`, data: dot(layer.color, 16, theme), ratio })
      dotSizes.forEach((size, index) => images.push({ id: `${key}|c${index + 1}`, data: dot(layer.color, size, theme), ratio }))
    }
  }
  return images
}
