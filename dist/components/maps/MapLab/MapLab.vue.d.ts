import { PresetId } from './lab-pins';
export type LabMode = 'per-layer' | 'per-layer-hide' | 'merged-ring' | 'merged-chips' | 'merged-pin';
type __VLS_Props = {
    mode: LabMode;
    preset?: PresetId;
    /** Cluster radius in pixels; the preset's own when left out. */
    clusterRadius?: number;
    title: string;
    note?: string;
    center?: [number, number];
    zoom?: number;
    /** How many of the lab's layers to draw: three by default, five for the many-layers story. */
    layerCount?: number;
    /** Layers shown as bands on the banded pin before a grey "+N" band. */
    maxBands?: number;
};
declare const __VLS_export: import('vue').DefineComponent<__VLS_Props, {}, {}, {}, {}, import('vue').ComponentOptionsMixin, import('vue').ComponentOptionsMixin, {
    view: (center: [number, number], zoom: number) => any;
}, string, import('vue').PublicProps, Readonly<__VLS_Props> & Readonly<{
    onView?: ((center: [number, number], zoom: number) => any) | undefined;
}>, {
    center: [number, number];
    note: string;
    maxBands: number;
    zoom: number;
    clusterRadius: number;
    preset: PresetId;
    layerCount: number;
}, {}, {}, {}, string, import('vue').ComponentProvideOptions, false, {}, any>;
declare const _default: typeof __VLS_export;
export default _default;
