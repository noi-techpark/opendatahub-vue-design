// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import type { Meta, StoryObj } from '@storybook/vue3-vite'
import CodePanel from './CodePanel.vue'

const meta = {
  title: 'Components/Data display/CodePanel',
  component: CodePanel,
  args: { label: 'Sample record', code: '{\n  "scode": "105",\n  "sname": "P1 Bolzano Centro",\n  "mvalue": 214\n}' },
} satisfies Meta<typeof CodePanel>

export default meta
type Story = StoryObj<typeof meta>

export const LineNumbered: Story = {}

export const Plain: Story = { args: { lineNumbers: false, hideLabel: true } }

export const WithTabs: Story = {
  args: {
    code: undefined,
    label: 'Response and code',
    status: '200 OK · 142 ms',
    lineNumbers: false,
    tabs: [
      { value: 'response', label: 'Response', code: '{\n  "offset": 0,\n  "limit": 10\n}' },
      { value: 'curl', label: 'cURL', code: 'curl -X GET "https://mobility.api.opendatahub.com/v2/flat/ParkingStation?limit=10"' },
    ],
  },
}

export const Highlighted: Story = {
  args: {
    code: undefined,
    label: 'Code in several languages',
    lineNumbers: false,
    tabs: [
      { value: 'curl', label: 'curl', language: 'bash', code: 'url=\'https://example.org/v1/items?pagenumber=1\'\nwhile [ -n "$url" ]; do\n  page=$(curl -sS "$url") || exit 1  # stop on error\n  url=$(jq -r \'.NextPage // empty\' <<<"$page")\ndone' },
      { value: 'python', label: 'Python', language: 'python', code: 'import json\nimport urllib.request\n\n\ndef get(url):\n    with urllib.request.urlopen(url) as response:\n        return json.load(response)  # 200 only' },
      { value: 'go', label: 'Go', language: 'go', code: 'func main() {\n\tres, err := http.Get("https://example.org")\n\tif err != nil {\n\t\tlog.Fatal(err)\n\t}\n\tdefer res.Body.Close()\n}' },
    ],
  },
}
