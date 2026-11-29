export type TimeUnit = 'minute' | 'hour' | 'day' | 'month' | 'year';
export interface TimeTicks {
    values: number[];
    unit: TimeUnit;
}
/** Ticks inside `[min, max]` on calendar boundaries, at most `maxTicks` of them. */
export declare function timeTicks(min: number, max: number, maxTicks: number): TimeTicks;
/** Tick label formatter for the span the axis currently shows. */
export declare function tickFormatter(locale: string | undefined, unit: TimeUnit, span: number): (value: number) => string;
/** Tooltip and table date formatter: date only when every sample sits on local midnight. */
export declare function sampleFormatter(locale: string | undefined, timestamps: number[]): (value: number) => string;
export declare const toTimestamp: (x: Date | number | string) => number;
