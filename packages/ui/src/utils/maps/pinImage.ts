// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

// The pin of the Open Data Hub map for MapLibre's image store: the shapes of the databrowser's
// MarkerIcon (69x76) drawn on a canvas. Colours are read from the design tokens when an image is
// made, so nothing is hard-coded; the count is a text layer, because it differs per feature.
import { contrastRatio, parseColor, tokenCss, tokenExists } from './colors'
import { drawSymbol, symbolOf } from './symbols'

export const outline =
  'M54.8432 53.2249C61.0773 47.6404 65 39.5283 65 30.5C65 13.6553 51.3447 0 34.5 0C17.6553 0 4 13.6553 4 30.5C4 39.5283 7.92275 47.6404 14.1568 53.2249C14.1776 53.246 14.1984 53.2669 14.2194 53.2879L24.591 63.6595C30.0636 69.1321 38.9364 69.1321 44.409 63.6595L54.7806 53.2879C54.8016 53.2669 54.8224 53.246 54.8432 53.2249Z'
export const disc =
  'M59.4324 30.7162C59.4324 44.3666 48.3666 55.4324 34.7162 55.4324C21.0658 55.4324 10 44.3666 10 30.7162C10 17.0658 21.0658 6 34.7162 6C48.3666 6 59.4324 17.0658 59.4324 30.7162Z'
export const countPatch = 'M23.5 55.5L11.5 43.5L9.5 39.5H60.5L59.5 43L52.5 53.5L45 56.5L31 58L23.5 55.5Z'

export const pinWidth = 69
export const pinHeight = 76

/** Cluster radius at which neighbouring pins do not overlap: the diagonal of the pin, since the clusters of a zoom level are at least a radius apart. */
export const pinClusterRadius = Math.ceil(Math.hypot(pinWidth, pinHeight))

/** Raises the pin so that its tip lands on the coordinate (the old marker was lifted 30px). */
export const pinOffset: [number, number] = [0, -30]

/** Where the count sits relative to the coordinate, in ems of the 10px count text: 65% of the pin's height. */
export const countOffset: [number, number] = [0, (pinHeight * 0.65 - pinHeight / 2 + pinOffset[1]) / 10]

export type PinState = 'normal' | 'dim' | 'active' | 'ring'

export interface PinSpec {
  state: PinState
  /** CSS colour of the disc; empty for the neutral token. */
  color: string
  /** Letter or two in the disc. */
  initial: string
  /** The count drawn into the white patch, such as `1`, `207` or `12k`; empty draws none. It is part of the image so that a pin on top covers the count of one beneath. */
  count: string
  /** The `compact` marker: the count of a cluster is drawn in the disc, large enough to read at 58 %, and the patch stays empty. */
  compact?: boolean
  /** A live layer's marker: the dot ringed in ink, so a moving thing reads apart from a place of the same colour drawn as a dot. */
  live?: boolean
}

export interface PinTheme {
  surface: string
  ink: string
  /** The letter or count on a coloured disc or band, which the kind colours are tuned to. */
  letter: string
  neutral: string
  dimmed: string
  focus: string
  font: string
}

export function pinTheme(from: Element): PinTheme {
  return {
    surface: tokenCss('surface', from),
    ink: tokenCss('ink', from),
    letter: tokenCss(tokenExists('map-letter', from) ? 'map-letter' : 'ink', from),
    neutral: tokenCss('map-pin', from),
    dimmed: tokenCss('map-pin-dimmed', from),
    focus: tokenCss('focus', from),
    font: getComputedStyle(from).fontFamily || 'system-ui, sans-serif',
  }
}

const prefix = 'pin'
const compactPrefix = 'cpin'

export function pinImageId({ state, color, initial, count, compact }: PinSpec) {
  return `${compact ? compactPrefix : prefix}|${state}|${color}|${initial}|${count}`
}

export function parsePinImageId(id: string): PinSpec | undefined {
  const [head, state, color = '', ...rest] = id.split('|')
  const count = rest.pop()
  if ((head !== prefix && head !== compactPrefix) || (state !== 'normal' && state !== 'dim' && state !== 'active' && state !== 'ring') || count === undefined) return undefined
  return { state, color, initial: rest.join('|'), count, ...(head === compactPrefix ? { compact: true } : {}) }
}

export function canvasOf(ratio: number, width = pinWidth, height = pinHeight) {
  const canvas = document.createElement('canvas')
  canvas.width = Math.ceil(width * ratio)
  canvas.height = Math.ceil(height * ratio)
  return canvas
}

function drawBody(ctx: CanvasRenderingContext2D, spec: PinSpec, theme: PinTheme) {
  const body = new Path2D(outline)
  const color = spec.color || theme.neutral
  ctx.fillStyle = theme.surface
  ctx.fill(body)
  if (spec.state === 'active') {
    ctx.lineWidth = 1
    ctx.strokeStyle = color
    ctx.stroke(body)
  }
  ctx.fillStyle = spec.state === 'dim' ? theme.dimmed : color
  ctx.fill(new Path2D(disc))
  // A compact cluster puts its count where the letter would be, at the size that reads at 58 %.
  const label = spec.compact && spec.count && spec.count !== '1' ? spec.count : spec.initial
  const symbol = label === spec.initial ? symbolOf(label) : undefined
  if (symbol) {
    ctx.fillStyle = theme.letter
    drawSymbol(ctx, symbol, pinWidth / 2, pinHeight * 0.33, 28)
  } else if (label) {
    ctx.fillStyle = theme.letter
    ctx.font = `700 ${spec.compact && label === spec.count ? (label.length <= 2 ? 22 : label.length === 3 ? 20 : 17) : 18}px ${theme.font}`
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText(label, pinWidth / 2, pinHeight * 0.33)
  }
  ctx.fillStyle = theme.surface
  ctx.fill(new Path2D(countPatch))
  if (spec.count && !spec.compact) {
    ctx.fillStyle = theme.ink
    ctx.font = `400 10px ${theme.font}`
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText(spec.count, pinWidth / 2, pinHeight * 0.65)
  }
}

/**
 * Draws `paint` on its own canvas first and then onto the result with the drop shadow (dy 4, blur 2,
 * as in the SVG), so the shadow falls under the whole marker, not under each part.
 */
export function shadowed(paint: (ctx: CanvasRenderingContext2D) => void, width: number, height: number, ratio: number, state: PinState): ImageData | undefined {
  if (typeof document === 'undefined') return undefined
  const layer = canvasOf(ratio, width, height)
  const canvas = canvasOf(ratio, width, height)
  // The pixels are read back at once; a canvas on the GPU makes that a stall of a hundred milliseconds or more per image.
  const layerContext = layer.getContext('2d', { willReadFrequently: true })
  const ctx = canvas.getContext('2d', { willReadFrequently: true })
  if (!layerContext || !ctx) return undefined
  layerContext.scale(ratio, ratio)
  paint(layerContext)
  ctx.shadowColor = 'rgba(0, 0, 0, 0.25)'
  ctx.shadowBlur = 4 * ratio
  ctx.shadowOffsetY = 4 * ratio
  if (state === 'active') ctx.filter = 'saturate(2)'
  ctx.drawImage(layer, 0, 0)
  return ctx.getImageData(0, 0, canvas.width, canvas.height)
}

/** The pin as pixels at `ratio` device pixels per CSS pixel. `ring` is the focus outline alone, transparent inside, to be laid over any pin. */
export function drawPin(spec: PinSpec, theme: PinTheme, ratio: number): ImageData | undefined {
  if (typeof document === 'undefined') return undefined
  if (spec.state === 'ring') {
    const canvas = canvasOf(ratio)
    const ctx = canvas.getContext('2d', { willReadFrequently: true })
    if (!ctx) return undefined
    ctx.scale(ratio, ratio)
    ctx.lineWidth = 3
    ctx.strokeStyle = theme.focus
    ctx.stroke(new Path2D(outline))
    return ctx.getImageData(0, 0, canvas.width, canvas.height)
  }
  return shadowed((ctx) => drawBody(ctx, spec, theme), pinWidth, pinHeight, ratio, spec.state)
}

const dotPrefix = 'dot'
const livePrefix = 'live'

export const dotImageId = ({ state, color, initial, count, live }: PinSpec) => `${live ? livePrefix : dotPrefix}|${state}|${color}|${initial}|${count}`

export function parseDotImageId(id: string): PinSpec | undefined {
  const [head, state, color = '', initial = '', count = ''] = id.split('|')
  if ((head !== dotPrefix && head !== livePrefix) || (state !== 'normal' && state !== 'dim' && state !== 'active')) return undefined
  return { state, color, initial, count, ...(head === livePrefix ? { live: true } : {}) }
}

/** Diameter of a dot marker: 16 px for a place, a bubble of 28, 36 or 46 px for a cluster by its count. */
export function dotDiameter(count: string): number {
  if (count === '' || count === '1') return 16
  const n = Number.parseInt(count, 10)
  return !Number.isFinite(n) || n < 10 ? 28 : n < 100 ? 36 : 46
}

/** The `dot` marker: a disc with a white rim, the layer's letter inside a place and the count inside a bubble, so colour is never the only cue. */
export function drawDot(spec: PinSpec, theme: PinTheme, ratio: number): ImageData | undefined {
  const diameter = dotDiameter(spec.count)
  const size = diameter + 10
  return shadowed(
    (ctx) => {
      const centre = size / 2
      if (spec.live) {
        ctx.beginPath()
        ctx.arc(centre, centre, diameter / 2 + 1.5, 0, Math.PI * 2)
        ctx.fillStyle = theme.ink
        ctx.fill()
      }
      ctx.beginPath()
      ctx.arc(centre, centre, diameter / 2, 0, Math.PI * 2)
      ctx.fillStyle = theme.surface
      ctx.fill()
      ctx.beginPath()
      ctx.arc(centre, centre, diameter / 2 - 2, 0, Math.PI * 2)
      ctx.fillStyle = spec.state === 'dim' ? theme.dimmed : spec.color || theme.neutral
      ctx.fill()
      if (spec.state === 'active') {
        ctx.lineWidth = 1
        ctx.strokeStyle = spec.color || theme.neutral
        ctx.stroke()
      }
      const text = diameter > 16 ? spec.count : spec.initial
      if (!text) return
      ctx.fillStyle = theme.letter
      const symbol = diameter > 16 ? undefined : symbolOf(text)
      if (symbol) {
        drawSymbol(ctx, symbol, centre, centre, 11)
        return
      }
      ctx.font = `700 ${diameter > 16 ? 12 : 10}px ${theme.font}`
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.fillText(text, centre, centre + 0.5)
    },
    size,
    size,
    ratio,
    spec.state,
  )
}

const arrowPrefix = 'arrow'
export const arrowImageId = (color: string) => `${arrowPrefix}|${color}`
export const parseArrowImageId = (id: string) => (id.startsWith(`${arrowPrefix}|`) ? { color: id.slice(arrowPrefix.length + 1) } : undefined)

/** The bearing arrow of a live marker: a triangle pointing north around the disc, which the layer rotates by the bearing. */
export function drawArrow(color: string, theme: PinTheme, ratio: number): ImageData | undefined {
  if (typeof document === 'undefined') return undefined
  const size = 40
  const canvas = canvasOf(ratio, size, size)
  const ctx = canvas.getContext('2d', { willReadFrequently: true })
  if (!ctx) return undefined
  ctx.scale(ratio, ratio)
  ctx.beginPath()
  ctx.moveTo(size / 2, 1)
  ctx.lineTo(size / 2 + 7, 13)
  ctx.lineTo(size / 2 - 7, 13)
  ctx.closePath()
  ctx.fillStyle = color || theme.neutral
  ctx.fill()
  ctx.lineWidth = 1.5
  ctx.strokeStyle = theme.surface
  ctx.stroke()
  return ctx.getImageData(0, 0, canvas.width, canvas.height)
}

const dotRingPrefix = 'ringdot'
export const dotRingImageId = (diameter: number) => `${dotRingPrefix}|${diameter}`
export const parseDotRingImageId = (id: string) => (id.startsWith(`${dotRingPrefix}|`) ? { diameter: Number(id.slice(dotRingPrefix.length + 1)) || 16 } : undefined)

/** The focus outline of a dot or live marker: a ring round a disc of `diameter`. */
export function drawDotRing(diameter: number, theme: PinTheme, ratio: number): ImageData | undefined {
  if (typeof document === 'undefined') return undefined
  const size = diameter + 14
  const canvas = canvasOf(ratio, size, size)
  const ctx = canvas.getContext('2d', { willReadFrequently: true })
  if (!ctx) return undefined
  ctx.scale(ratio, ratio)
  ctx.beginPath()
  ctx.arc(size / 2, size / 2, diameter / 2 + 3, 0, Math.PI * 2)
  ctx.lineWidth = 3
  ctx.strokeStyle = theme.focus
  ctx.stroke()
  return ctx.getImageData(0, 0, canvas.width, canvas.height)
}

const calloutPrefix = 'callout'
const calloutDotPrefix = 'cdot'

export type CalloutState = 'normal' | 'dim'

export const calloutImageId = (state: CalloutState, color: string) => `${calloutPrefix}|${state}|${color}`
export const calloutDotImageId = (state: CalloutState, color: string) => `${calloutDotPrefix}|${state}|${color}`

export function parseCalloutImageId(id: string): { dot: boolean; state: CalloutState; color: string } | undefined {
  const [head, state, ...color] = id.split('|')
  if ((head !== calloutPrefix && head !== calloutDotPrefix) || (state !== 'normal' && state !== 'dim')) return undefined
  return { dot: head === calloutDotPrefix, state, color: color.join('|') }
}

/** Diameter of the dot a callout points at, in CSS pixels. */
export const calloutDotDiameter = 6

/** The callout pill in CSS pixels: a body of `bodyHeight` and a tail below it whose tip is the image's bottom centre. */
export const callout = { width: 40, height: 31, bodyHeight: 24, tail: 5, rim: 1.5 }

/** The pill's fill: the layer colour laid lightly over the surface, at the strongest share that keeps the ink at 4.5:1. */
export function calloutTint(color: string, theme: PinTheme): string {
  const base = parseColor(color)
  const surface = parseColor(theme.surface)
  const ink = parseColor(theme.ink)
  if (!base || !surface || !ink) return theme.surface
  for (let step = 17; step > 0; step--) {
    const mixed = surface.map((channel, i) => Math.round(channel + ((base[i]! - channel) * step) / 100)) as [number, number, number]
    if (contrastRatio(mixed, ink) >= 4.5) return `rgb(${mixed.join(', ')})`
  }
  return theme.surface
}

/**
 * How MapLibre stretches the pill round its text, in image pixels: two stretchable columns either side of the tail keep
 * the tail centred and unstretched, and only the body's middle row grows.
 */
export function calloutStretch(ratio: number) {
  const at = (css: number) => css * ratio
  return {
    stretchX: [
      [at(13), at(15)],
      [at(25), at(27)],
    ] as [number, number][],
    stretchY: [[at(11), at(13)]] as [number, number][],
    content: [at(12), at(3), at(28), at(21)] as [number, number, number, number],
  }
}

/** The callout pill in the layer colour, or in the dimmed token for a dimmed feature: a rim of the colour round its tint. */
export function drawCallout(state: CalloutState, color: string, theme: PinTheme, ratio: number): ImageData | undefined {
  if (typeof document === 'undefined') return undefined
  const { width, height, bodyHeight, tail, rim } = callout
  const canvas = canvasOf(ratio, width, height)
  const ctx = canvas.getContext('2d', { willReadFrequently: true })
  if (!ctx) return undefined
  ctx.scale(ratio, ratio)
  const own = state === 'dim' ? theme.dimmed : color || theme.neutral
  const shape = (inset: number, fill: string) => {
    ctx.beginPath()
    ctx.roundRect(inset, inset, width - 2 * inset, bodyHeight - 2 * inset, bodyHeight / 2 - inset)
    ctx.moveTo(width / 2 - tail + inset, bodyHeight - inset - 1)
    ctx.lineTo(width / 2, height - inset)
    ctx.lineTo(width / 2 + tail - inset, bodyHeight - inset - 1)
    ctx.closePath()
    ctx.fillStyle = fill
    ctx.fill()
  }
  shape(0, own)
  shape(rim, calloutTint(own, theme))
  return ctx.getImageData(0, 0, canvas.width, canvas.height)
}

/**
 * The dot a callout points at: a plain disc, small enough that the pills of its neighbours fit round it. A dimmed dot
 * is ringed in ink, since the grey of the dimmed token alone can vanish into the basemap.
 */
export function drawCalloutDot(state: CalloutState, color: string, theme: PinTheme, ratio: number): ImageData | undefined {
  if (typeof document === 'undefined') return undefined
  const canvas = canvasOf(ratio, calloutDotDiameter, calloutDotDiameter)
  const ctx = canvas.getContext('2d', { willReadFrequently: true })
  if (!ctx) return undefined
  ctx.scale(ratio, ratio)
  const disc = (radius: number, fill: string) => {
    ctx.beginPath()
    ctx.arc(calloutDotDiameter / 2, calloutDotDiameter / 2, radius, 0, Math.PI * 2)
    ctx.fillStyle = fill
    ctx.fill()
  }
  if (state === 'dim') {
    disc(calloutDotDiameter / 2, theme.ink)
    disc(calloutDotDiameter / 2 - 1, theme.dimmed)
  } else disc(calloutDotDiameter / 2, color || theme.neutral)
  return ctx.getImageData(0, 0, canvas.width, canvas.height)
}
