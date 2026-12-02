import { ChartRange, NumberPoint, StringPoint } from './types';
interface Timed {
    t: number;
}
export declare const finiteNumbers: (points: readonly NumberPoint[]) => NumberPoint[];
export declare const finiteTimes: (points: readonly StringPoint[]) => StringPoint[];
export declare const lowerBound: (points: readonly Timed[], t: number) => number;
export declare const countInRange: (points: readonly Timed[], range: ChartRange) => number;
export declare const gapThreshold: (points: readonly Timed[], periodSeconds: number) => number;
export declare const interpolate: (a: NumberPoint, b: NumberPoint, t: number) => number;
/** How a line gets from one value to the next: within how long a step, and at what value in between. */
export interface Joining {
    threshold: number;
    valueBetween: (a: NumberPoint, b: NumberPoint, t: number) => number;
}
export declare const clipToRange: (points: readonly NumberPoint[], range: ChartRange, joining: Joining) => NumberPoint[];
export interface LineRuns {
    runs: NumberPoint[][];
    decimated: boolean;
}
export declare const lineRuns: (points: readonly NumberPoint[], threshold: number, buckets: number) => LineRuns;
type Place = (t: number) => number;
export declare const linePath: (runs: readonly NumberPoint[][], x: Place, y: Place, digits?: number) => string;
export declare const stepPath: (runs: readonly NumberPoint[][], x: Place, y: Place, digits?: number) => string;
export declare const extent: (points: readonly NumberPoint[]) => {
    min: number;
    max: number;
};
export declare const createArrayMemo: <T>() => (array: object, key: string, compute: () => T) => T;
export {};
