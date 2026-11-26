// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import hljs from 'highlight.js/lib/core'
import bash from 'highlight.js/lib/languages/bash'
import go from 'highlight.js/lib/languages/go'
import java from 'highlight.js/lib/languages/java'
import javascript from 'highlight.js/lib/languages/javascript'
import json from 'highlight.js/lib/languages/json'
import python from 'highlight.js/lib/languages/python'
import xml from 'highlight.js/lib/languages/xml'

const definitions = { bash, go, java, javascript, json, python, xml }

for (const [name, definition] of Object.entries(definitions)) hljs.registerLanguage(name, definition)

/** Languages `CodePanel` can colour. */
export const highlightLanguages = ['bash', 'go', 'java', 'javascript', 'json', 'python', 'xml'] as const

export type HighlightLanguage = (typeof highlightLanguages)[number]

const isHighlightLanguage = (name: string | undefined): name is HighlightLanguage =>
  highlightLanguages.some((language) => language === name)

const tag = /<(\/?)span\b[^>]*>|\n/g

/**
 * The code as one HTML string per line, or undefined when the language is unknown. The HTML is highlight.js
 * output, which escapes the code; a token that spans lines is closed at each line end and reopened on the next,
 * so every line stands alone.
 */
export function highlightLines(code: string, language: string | undefined): string[] | undefined {
  if (!isHighlightLanguage(language)) return undefined
  const html = hljs.highlight(code, { language, ignoreIllegals: true }).value
  const lines: string[] = []
  const open: string[] = []
  let line = ''
  let last = 0
  for (const match of html.matchAll(tag)) {
    line += html.slice(last, match.index)
    last = match.index + match[0].length
    if (match[0] === '\n') {
      lines.push(line + '</span>'.repeat(open.length))
      line = open.join('')
    } else if (match[1]) {
      open.pop()
      line += match[0]
    } else {
      open.push(match[0])
      line += match[0]
    }
  }
  lines.push(line + html.slice(last))
  return lines
}
