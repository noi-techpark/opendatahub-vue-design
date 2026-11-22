// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import { Navigation } from '@lucide/vue'
import type { Meta, StoryObj } from '@storybook/vue3-vite'
import DatasetTable from './DatasetTable.vue'
import type { DatasetRow } from './DatasetTable.vue'

const base = { category: 'Mobility', categoryIcon: Navigation, access: { label: 'Open', tone: 'success' } } as const

const rows: DatasetRow[] = [
  { ...base, id: 'parking', title: 'Parking real-time availability', href: '#parking', description: 'Live occupancy of public parking facilities.', distributionCount: 3, formats: ['Content', 'Time series', 'Archive'], timeCoverage: 'Data from 2014', updated: '4 min ago', lifecycle: { label: 'Core / Production' }, bookmarked: true },
  { ...base, id: 'traffic', title: 'Traffic counters', href: '#traffic', description: 'Vehicle counts and average speed.', access: { label: 'Upon request', tone: 'warning' }, distributionCount: 2, formats: ['Content', 'Time series'], timeCoverage: 'Data from 2012', updated: '15 min ago', lifecycle: { label: 'Core / Production' } },
  { ...base, id: 'malyn', title: 'Malyn city public transport', href: '#malyn', description: 'Static schedule and live feeds.', distributionCount: 4, formats: ['GTFS Schedule', 'GTFS Realtime'], knownIssues: 1, timeCoverage: 'Data from 2024', updated: '46 s ago', lifecycle: { label: 'Core / Production' } },
  { ...base, id: 'bluetooth', title: 'Bluetooth traffic sensors', href: '#bluetooth', description: 'Travel times between detectors.', distributionCount: 2, formats: ['Time series', 'Archive'], timeCoverage: '2016 – 2022', updated: 'last record 14.06.2022', lifecycle: { label: 'Deprecated · Archived', tone: 'muted' } },
  { ...base, id: 'old', title: 'Old parking feed v1', href: '#old', description: 'First version of the parking feed.', distributionCount: 1, formats: ['Content'], knownIssues: 1, timeCoverage: 'Data from 2012', updated: '10 min ago', lifecycle: { label: 'Deprecated · Archived from 31.03.2027', tone: 'danger' } },
]

const meta = {
  title: 'Domain/Catalog/DatasetTable',
  component: DatasetTable,
  parameters: { layout: 'padded' },
  args: { rows, caption: 'Datasets' },
} satisfies Meta<typeof DatasetTable>

export default meta
type Story = StoryObj<typeof meta>

export const Table: Story = { parameters: { showcase: { viewports: [1280, 375] } } }

export const List: Story = { args: { variant: 'list' }, parameters: { showcase: { viewports: [1280, 375] } } }

export const TablePreviewing: Story = { args: { previewingId: 'malyn' }, parameters: { showcase: { viewports: [1280, 375] } } }

export const ListPreviewing: Story = { args: { variant: 'list', previewingId: 'malyn' }, parameters: { showcase: { viewports: [1280, 375] } } }

export const Empty: Story = { args: { rows: [] } }

export const TableStackedOnMobile: Story = { globals: { viewport: { value: 'mobile', isRotated: false } } }

export const ListOnMobile: Story = { args: { variant: 'list' }, globals: { viewport: { value: 'mobile', isRotated: false } } }
