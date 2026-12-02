import { ChartRange, StringPoint } from './types';
export interface BandSegment {
    from: number;
    to: number;
    value: string;
}
export declare const bandSegments: (points: readonly StringPoint[], periodSeconds: number, range: ChartRange, threshold: number) => BandSegment[];
export declare const bandTintIndex: (segments: readonly BandSegment[]) => Map<string, number>;
export declare const labelFits: (widthPx: number, label: string, charPx: number) => boolean;
export declare const segmentAt: (segments: readonly BandSegment[], t: number) => BandSegment | undefined;
