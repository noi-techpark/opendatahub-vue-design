export interface NumberPoint {
    t: number;
    value: number;
}
export interface Decimated {
    points: NumberPoint[];
    total: number;
    decimated: boolean;
}
export declare const decimateMinMax: (points: readonly NumberPoint[], buckets: number) => Decimated;
