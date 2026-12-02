import { linePath, Joining } from './lines';
import { ChartGaps, NumberPoint } from './types';
/** What the cursor reads of a line: the value it shows, and whether that value is held from an earlier time. */
export interface Reading {
    point: NumberPoint;
    held: boolean;
}
/** How a chart draws and reads the time between two values. */
export interface GapPolicy extends Joining {
    path: typeof linePath;
    read: (points: readonly NumberPoint[], t: number) => Reading | undefined;
    dots: boolean;
}
/** The policy of `gaps` for a series whose gap threshold is `gapThreshold`, in milliseconds. */
export declare const gapPolicy: (gaps: ChartGaps, gapThreshold: number) => GapPolicy;
