import { ChartRange, NumberPoint } from './types';
export declare const numberAt: (points: readonly NumberPoint[], t: number, threshold: number) => NumberPoint | undefined;
export declare const clampTime: (t: number, range: ChartRange) => number;
export declare const stepCursor: (key: string, cursor: number | undefined, range: ChartRange) => number | undefined | null;
