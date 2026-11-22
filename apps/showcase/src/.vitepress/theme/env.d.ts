// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: CC0-1.0

declare module 'virtual:stories' {
  export const stories: Record<string, () => Promise<unknown>>
  export const preview: () => Promise<unknown>
}

declare module 'virtual:foundations' {
  export const colors: {
    groups: { title: string; tokens: { name: string; variable: string; rgb: string; hex: string; usage: string }[] }[]
    legacy: { name: string; value: string }[]
  }
  export const typeRoles: { role: string; size: string; lineHeight: string; weight: string; tracking: string }[]
  export const fontFamily: string
  export const iconNames: string[]
  export const icons: Record<string, object>
}
