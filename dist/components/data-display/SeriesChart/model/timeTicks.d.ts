import { ChartRange } from './types';
export interface TimeTick {
    t: number;
    label: string;
    major: boolean;
}
export declare const timeTicks: (range: ChartRange, widthPx: number, locale?: string) => TimeTick[];
