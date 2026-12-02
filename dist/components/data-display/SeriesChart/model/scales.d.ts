import { NumberSeries } from './types';
export interface LinearScale {
    lo: number;
    hi: number;
    step: number;
    ticks: number[];
}
export declare const decimalsOf: (step: number) => number;
export declare const niceScale: (min: number, max: number, count: number) => LinearScale;
export declare const alignedScale: (min: number, max: number, intervals: number) => LinearScale;
export declare const floorAtZero: (min: number, max: number) => number;
export declare const withHeadroom: (min: number, max: number) => {
    min: number;
    max: number;
};
export declare const MAX_UNITS = 2;
export interface UnitGroups {
    units: string[];
    hidden: NumberSeries[];
}
export declare const groupByUnit: (series: readonly NumberSeries[]) => UnitGroups;
