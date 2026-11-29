/** Channels of a colour token (`--color-accent` holds `80 116 47`), read where the element sits so a themed subtree is honoured. */
export declare function tokenChannels(name: string, from?: Element): [number, number, number];
/** `#rrggbb` of a colour token. The drawing library takes hex only, so the value is built at runtime from the token and nothing is hard-coded. */
export declare function tokenHex(name: string, from?: Element): `#${string}`;
/** `rgb(r, g, b)` of a colour token, the form MapLibre paint properties and canvas fills both take. */
export declare function tokenCss(name: string, from?: Element): string;
/** Whether the token is defined where `from` sits; a missing one reads as black in `tokenChannels`. */
export declare function tokenExists(name: string, from?: Element): boolean;
/** Channels of `#rgb`, `#rrggbb` or `rgb(r, g, b)`; undefined for any other form. */
export declare function parseColor(css: string): [number, number, number] | undefined;
export declare function contrastRatio(a: [number, number, number], b: [number, number, number]): number;
/** Whether a line of this colour reads at 3:1 on a light basemap and on a dark one (MAP-102). A colour that cannot be read is refused. */
export declare function holdsOnBothBasemaps(css: string): boolean;
