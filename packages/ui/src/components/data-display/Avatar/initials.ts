// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

/** The letters of an `Avatar` for a name: the first letters of its first and last word. */
export function initialsOf(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean)
  if (words.length === 0) return ''
  const ends = words.length === 1 ? [words[0]!] : [words[0]!, words[words.length - 1]!]
  return ends.map((word) => Array.from(word)[0]).join('')
}
