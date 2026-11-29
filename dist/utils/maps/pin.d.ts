/**
 * Hue of a kind of place: the string hash of the databrowser's map, which colours each dataset's
 * pins the same way on every visit. The hash can go negative and CSS wraps the hue.
 */
export declare function kindColor(kind: string, saturation?: number, lightness?: number): string;
