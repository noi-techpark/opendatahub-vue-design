// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import CodePanel from './CodePanel.vue'
import { highlightLanguages } from './highlight'
import type { HighlightLanguage } from './highlight'

describe('CodePanel', () => {
  it('numbers every line and keeps the numbers out of the accessibility tree', () => {
    const wrapper = mount(CodePanel, { props: { label: 'Sample record', code: '{\n  "a": 1\n}' } })
    const numbers = wrapper.findAll('li > span[aria-hidden="true"]')
    expect(numbers.map((n) => n.text())).toEqual(['1', '2', '3'])
  })

  it('can drop the line numbers', () => {
    const wrapper = mount(CodePanel, { props: { label: 'Payload', code: 'a\nb', lineNumbers: false } })
    expect(wrapper.findAll('li > span[aria-hidden="true"]')).toHaveLength(0)
  })

  it('makes the scrolling region focusable so it can be read by keyboard', () => {
    const wrapper = mount(CodePanel, { props: { label: 'Sample record', code: 'x' } })
    const region = wrapper.get('[role="region"]')
    expect(region.attributes('tabindex')).toBe('0')
    expect(region.attributes('aria-label')).toBe('Sample record')
  })

  // A scroll container around the tabs turned the underline's 1px overlap into a vertical scrollbar.
  it('wraps the tabs on a narrow panel instead of scrolling them', () => {
    const wrapper = mount(CodePanel, {
      props: {
        label: 'Languages',
        tabs: ['curl', 'Python', 'JavaScript', 'Go', 'Java'].map((name) => ({ value: name, label: name, code: name })),
      },
    })
    const list = wrapper.get('[role="tablist"]')
    expect(list.classes()).toContain('flex-wrap')
    expect(list.classes().some((c) => c.startsWith('overflow'))).toBe(false)
    for (const tab of wrapper.findAll('[role="tab"]')) expect(tab.classes()).not.toContain('-mb-px')
  })

  it('switches between tabs and shows the status', async () => {
    const wrapper = mount(CodePanel, {
      props: {
        label: 'Response and code',
        status: '200 OK · 142 ms',
        tabs: [
          { value: 'response', label: 'Response', code: '{}' },
          { value: 'curl', label: 'cURL', code: 'curl -X GET url' },
        ],
      },
    })
    expect(wrapper.text()).toContain('200 OK · 142 ms')
    expect(wrapper.text()).toContain('{}')
    await wrapper.findAll('[role="tab"]')[1]!.trigger('mousedown', { button: 0, ctrlKey: false })
    await wrapper.findAll('[role="tab"]')[1]!.trigger('focus')
    expect(wrapper.get('[role="tabpanel"][data-state="active"]').text()).toContain('curl -X GET url')
  })

  it('hides the label visually without removing it', () => {
    const wrapper = mount(CodePanel, { props: { label: 'Sample payload', code: 'x', hideLabel: true } })
    expect(wrapper.get('p').classes()).toContain('sr-only')
  })

  describe('highlighting', () => {
    it('wraps tokens in highlight.js classes and keeps the text of every line', () => {
      const code = 'import json\n\nprint("a")  # note'
      const wrapper = mount(CodePanel, { props: { label: 'Code', code, language: 'python', lineNumbers: false } })
      expect(wrapper.find('.hljs-keyword').exists()).toBe(true)
      expect(wrapper.find('.hljs-string').exists()).toBe(true)
      expect(wrapper.find('.hljs-comment').exists()).toBe(true)
      expect(wrapper.findAll('li')).toHaveLength(3)
      expect(wrapper.findAll('li').map((li) => li.text())).toEqual(code.split('\n'))
    })

    it('never turns the code into markup', () => {
      const code = 'echo "<img src=x onerror=alert(1)>" # <b>'
      const wrapper = mount(CodePanel, { props: { label: 'Code', code, language: 'bash' } })
      expect(wrapper.find('img').exists()).toBe(false)
      expect(wrapper.find('b').exists()).toBe(false)
      expect(wrapper.text()).toContain('<img src=x onerror=alert(1)>')
    })

    it('shows plain text for a language it does not know', () => {
      const wrapper = mount(CodePanel, { props: { label: 'Code', code: 'if x { y }', language: 'cobol' as HighlightLanguage } })
      expect(wrapper.find('li span > span').exists()).toBe(false)
      expect(wrapper.text()).toContain('if x { y }')
    })

    it('closes and reopens a token that spans lines, so each line stands alone', () => {
      const wrapper = mount(CodePanel, { props: { label: 'Code', code: '/* one\n two */ int a;', language: 'java', lineNumbers: false } })
      const lines = wrapper.findAll('li')
      expect(lines).toHaveLength(2)
      expect(lines[0]!.find('.hljs-comment').text()).toBe('/* one')
      expect(lines[1]!.find('.hljs-comment').text()).toBe('two */')
    })

    it('copies the plain code of the visible tab', async () => {
      let copied = ''
      Object.defineProperty(navigator, 'clipboard', { value: { writeText: async (text: string) => void (copied = text) }, configurable: true })
      const code = 'curl -s "https://example.org/?a=1&b=<2>"'
      const wrapper = mount(CodePanel, {
        props: { label: 'Code', tabs: [{ value: 'curl', label: 'curl', code, language: 'bash' }] },
      })
      await wrapper.get('button:not([role="tab"])').trigger('click')
      await new Promise((resolve) => setTimeout(resolve))
      expect(copied).toBe(code)
    })

    it('does not throw for a language named like an Object.prototype key', () => {
      for (const language of ['constructor', 'toString', '__proto__', 'hasOwnProperty']) {
        const wrapper = mount(CodePanel, { props: { label: 'Code', code: 'a < b', language: language as HighlightLanguage } })
        expect(wrapper.text()).toContain('a < b')
      }
    })

    it('keeps the height of blank lines', () => {
      const wrapper = mount(CodePanel, { props: { label: 'Code', code: 'a\n\nb', language: 'python', lineNumbers: false } })
      expect(wrapper.findAll('li').map((li) => li.classes())).toSatisfy((all: string[][]) => all.every((c) => c.includes('min-h-[1lh]')))
    })

    const hostile: Record<HighlightLanguage, string> = {
      bash: 'echo "<script>alert(1)</script>" # </span><span class="x">\ncat <<EOF\n</span> & \'quoted\' "\nEOF',
      go: 'var s = `</span><img src=x onerror=alert(1)>\nsecond line <script>` // </span>',
      java: '/* </span>\n<script>alert("x")</script> */ String s = "</span>\\";',
      javascript: 'const t = `<b>${x}</b>\n</span> ${"<script>"}`; // <img onerror=x>',
      json: '{"a": "</span><script>", "b": "\'", "c": ["<img src=x onerror=alert(1)>"]}',
      python: 's = f"</span>{a}<script>"\n\"\"\"doc </span>\n<b>x</b>\"\"\"',
      xml: '<a href="x"><![CDATA[</span><script>\nalert(1)</script>]]><b>&amp; &lt;</b></a>',
    }

    it.each(highlightLanguages)('turns hostile %s into text and class-only spans', (language) => {
      const code = hostile[language]
      const wrapper = mount(CodePanel, { props: { label: 'Code', code, language, lineNumbers: false } })
      const rows = wrapper.findAll('li')
      expect(rows.map((row) => row.text())).toEqual(code.split('\n'))
      for (const row of rows) {
        for (const element of row.element.querySelectorAll('*')) {
          expect(element.tagName).toBe('SPAN')
          expect(element.getAttributeNames()).toEqual(['class'])
        }
      }
    })
  })

  it('draws the copy button as an icon alone when asked, named by copyLabel', () => {
    const wrapper = mount(CodePanel, { props: { code: 'x', label: 'Code', copyLabel: 'Copy code', copyIconOnly: true } })
    const button = wrapper.get('button[aria-label="Copy code"]')
    expect(button.text()).toBe('')
  })
})
