// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

/** Replaces each `{name}` of a label with its value and leaves unknown names as written. */
export const fillTemplate = (template: string, named: Record<string, string> = {}): string =>
  template.replace(/\{(\w+)\}/g, (match, name: string) => named[name] ?? match)
