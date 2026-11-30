import { ChartRange, NumberPoint, StringPoint } from './types';
interface Timed {
    t: number;
}
export declare const finiteNumbers: (points: readonly NumberPoint[]) => NumberPoint[];
export declare const finiteTimes: (points: readonly StringPoint[]) => StringPoint[];
export declare const lowerBound: (points: readonly Timed[], t: number) => number;
export declare const countInRange: (points: readonly Timed[], range: ChartRange) => number;
export declare const gapThreshold: (points: readonly Timed[], periodSeconds: number) => number;
export declare const clipToRange: (points: readonly NumberPoint[], range: ChartRange, threshold: number) => NumberPoint[];
export interface LineRuns {
    runs: NumberPoint[][];
    decimated: boolean;
}
export declare const lineRuns: (points: readonly NumberPoint[], threshold: number, buckets: number) => LineRuns;
export declare const linePath: (runs: readonly NumberPoint[][], x: (t: number) => number, y: (value: number) => number, digits?: number) => string;
export declare const extent: (points: readonly NumberPoint[]) => {
    min: number;
    max: number;
};
export declare const createArrayMemo: <T>() => (array: object, key: string, compute: () => T) => T;
export {};
