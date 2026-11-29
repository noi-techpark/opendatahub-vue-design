import { BandEntry } from './bands';
import { PinTheme } from './pinImage';
/** The layers of one banded-pin family, indexed as the counts in the image id are. */
export interface BandSet {
    layers: Array<{
        id: string;
        letter: string;
        color: string;
    }>;
    maxBands: number;
    bandHeight: number;
}
export declare const bandsPrefix = "bands";
export declare const bandsJsonPrefix = "bandsjson";
export declare const bandsImageId: (setKey: string, counts: readonly number[]) => string;
export interface ParsedBands {
    entries: BandEntry[];
    /** The cluster's own total, when the id carries it: a server cluster whose `counts` name no known layer is drawn as a plain pin with it. */
    total?: number;
}
/** Longest `counts` text that is put into an image name; geo-api bounds it at 15,101 characters (100 keys of 128), a longer one is not read (MAP-1300). */
export declare const MAX_COUNTS = 16000;
export declare const bandsJsonImageId: (setKey: string, total: number, counts: string) => string;
/** The entries an image id stands for, or undefined when the id is not a bands id or names an unknown set. */
export declare function parseBandsImageId(id: string, sets: ReadonlyMap<string, BandSet>): ParsedBands | undefined;
/** The focus ring of a pin that is `extra` units taller than today's. */
export declare function drawRing(extra: number, theme: PinTheme, ratio: number): ImageData | undefined;
/** Height beyond today's pin that a banded pin of these entries has. */
export declare function extraOf(entries: readonly BandEntry[], maxBands?: number, bandHeight?: number): number;
/** Today's pin with the total when one layer holds the whole cluster; the banded pin from two layers on. */
export declare function drawBands(entries: readonly BandEntry[], theme: PinTheme, ratio: number, maxBands?: number, bandHeight?: number, knownTotal?: number): ImageData | undefined;
