// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: CC0-1.0

import type { Preview } from '@storybook/vue3-vite'
import '../src/styles/storybook.css'
import workerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?url'
import { configureMap } from '../src/utils/maps/useMapInstance'

configureMap({ workerUrl })

const preview: Preview = {
  tags: ['autodocs'],
  parameters: {
    controls: { matchers: { color: /(background|color)$/i } },
    viewport: {
      options: {
        mobile: { name: 'Mobile', styles: { width: '375px', height: '812px' } },
        tablet: { name: 'Tablet', styles: { width: '768px', height: '1024px' } },
        desktop: { name: 'Desktop', styles: { width: '1280px', height: '900px' } },
      },
    },
  },
}

export default preview
