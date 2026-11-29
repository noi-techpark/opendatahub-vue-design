import { PinTheme } from '../../../utils/maps/pinImage';
export type PresetId = 'pin69' | 'pin40' | 'dot';
export interface Preset {
    id: PresetId;
    label: string;
    /** Cluster radius in pixels that the preset needs so neighbouring markers do not overlap. */
    radius: number;
    /** Image offset from the coordinate, in pixels. */
    imageOffset: [number, number];
    /** Count text offset from the coordinate, in ems of `textSize`. */
    textOffset: (tier?: number) => [number, number];
    textSize: number;
    /** Cluster images by count tier: 1 means one image for every count. */
    tiers: number;
}
export declare const outline = "M54.8432 53.2249C61.0773 47.6404 65 39.5283 65 30.5C65 13.6553 51.3447 0 34.5 0C17.6553 0 4 13.6553 4 30.5C4 39.5283 7.92275 47.6404 14.1568 53.2249C14.1776 53.246 14.1984 53.2669 14.2194 53.2879L24.591 63.6595C30.0636 69.1321 38.9364 69.1321 44.409 63.6595L54.7806 53.2879C54.8016 53.2669 54.8224 53.246 54.8432 53.2249Z";
export declare const presets: Record<PresetId, Preset>;
export interface LabImage {
    id: string;
    data: ImageData;
    ratio: number;
}
export declare function presetImages(preset: Preset, layers: Array<{
    id: string;
    letter: string;
    color: string;
}>, theme: PinTheme): LabImage[];
