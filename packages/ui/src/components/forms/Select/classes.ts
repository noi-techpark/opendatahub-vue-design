// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

export interface ControlLook {
  size: 'md' | 'lg'
  block?: boolean
  invalid: boolean
}

/** The bordered box of the closed control, the same for the designed list, the searchable one and the native select. */
export function controlClasses({ size, block, invalid }: ControlLook): string[] {
  return [
    'relative items-center rounded-control border bg-surface text-ink pointer-coarse:min-h-touch',
    'has-[:disabled]:cursor-not-allowed has-[:disabled]:bg-surface-muted has-[:disabled]:text-ink-subtle',
    invalid ? 'border-danger' : 'border-line',
    'has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-focus',
    size === 'lg' ? 'h-[46px] text-ui' : 'h-10 text-body',
    block ? 'flex w-full' : 'inline-flex',
  ]
}

/** Left padding of the value, which makes room for the icon; the right one is set by what sits at the right edge. */
export function valueStart(size: 'md' | 'lg', hasIcon: boolean): string {
  if (size === 'lg') return hasIcon ? 'pl-10' : 'pl-4'
  return hasIcon ? 'pl-9' : 'pl-3'
}

/** Right padding of the value: room for the chevron, and for the clear button when there is one. */
export function valueEnd(size: 'md' | 'lg', clearButton: boolean): string {
  if (clearButton) return 'pr-16'
  return size === 'lg' ? 'pr-10' : 'pr-9'
}

/** The open list's panel; each list adds its height cap and minimum width from its primitive's variables. */
export const listClasses =
  'z-50 overflow-hidden rounded-control border border-line-strong bg-surface text-ink shadow-[0_6px_16px_rgb(var(--color-ink)/0.12)]'

export const itemClasses =
  'relative flex min-h-9 [@media(any-pointer:coarse)]:min-h-touch cursor-pointer select-none items-center gap-2 rounded-inner px-3 text-body text-ink outline-none data-[highlighted]:bg-surface-muted data-[state=checked]:font-bold data-[disabled]:cursor-not-allowed data-[disabled]:text-ink-disabled'

/** An option's `description`, muted after its label; it dims with a disabled row. */
export const descriptionClasses = 'min-w-0 truncate text-body-sm font-normal text-ink-muted [[data-disabled]_&]:text-ink-disabled'

/** The check mark of the chosen row, pushed to the row's end. */
export const indicatorClasses = 'ml-auto flex text-accent'
