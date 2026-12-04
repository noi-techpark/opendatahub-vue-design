// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

/** A text folded for matching, with the index in the original text of every folded character. */
export interface FoldedText {
  text: string
  origin: number[]
}

const foldChar = (char: string) => char.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()

/** Case and accents do not count: "citta" finds "Città", "BOZEN" finds "Bozen". */
export function fold(text: string): FoldedText {
  let folded = ''
  const origin: number[] = []
  // Folding one character at a time keeps the map back to the original, which the folded text alone
  // loses: a combining accent folds to nothing, a Hangul syllable to two or three jamo.
  for (let index = 0; index < text.length; index++) {
    const part = foldChar(text[index]!)
    folded += part
    for (let n = 0; n < part.length; n++) origin.push(index)
  }
  return { text: folded, origin }
}

export function foldQuery(text: string): string {
  return fold(text.trim()).text
}

/** The part of `label` that matches the folded query, as `[before, match, after]`, or null. */
export function splitMatch(label: FoldedText, original: string, query: string): [string, string, string] | null {
  if (!query) return null
  const at = label.text.indexOf(query)
  if (at < 0) return null
  const start = label.origin[at]!
  let end = label.origin[at + query.length - 1]! + 1
  // A label written decomposed ("a" then a combining grave) keeps its accent with the marked letter.
  while (end < original.length && foldChar(original[end]!) === '') end++
  return [original.slice(0, start), original.slice(start, end), original.slice(end)]
}
