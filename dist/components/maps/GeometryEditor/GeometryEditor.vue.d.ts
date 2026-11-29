import { GeometryKind, Position } from '../../../utils/maps/types';
import { WktErrorCode } from '../../../utils/maps/wkt';
export type GeometryEditorError = WktErrorCode | 'wrongType';
export interface GeometryEditorLabels {
    /** Accessible name of the map. */
    map: string;
    /** Button that starts drawing a point. */
    drawPoint: string;
    /** Button that starts drawing a line. */
    drawLine: string;
    /** Button that starts drawing a polygon. */
    drawPolygon: string;
    /** Button that stops drawing without keeping an unfinished shape. */
    cancel: string;
    /** Button that removes the shape. */
    clear: string;
    /** Label of the WKT text field. */
    text: string;
    /** Instruction while a point is being drawn. */
    hintPoint: string;
    /** Instruction while a line is being drawn. */
    hintLine: string;
    /** Instruction while a polygon is being drawn. */
    hintPolygon: string;
    /** Error: the text is not WKT. */
    errorSyntax: string;
    /** Error: a WKT type other than Point, LineString and Polygon. */
    errorUnsupported: string;
    /** Error: a coordinate outside longitude ±180 or latitude ±90. */
    errorRange: string;
    /** Error: a line with fewer than two positions or a ring with fewer than four. */
    errorTooFewPositions: string;
    /** Error: a polygon ring whose last position differs from its first. */
    errorOpenRing: string;
    /** Error: valid WKT of another type than `geometryType`; `{type}` is replaced by it. */
    errorWrongType: string;
}
type __VLS_Props = {
    /** The kind of shape this editor draws and accepts; WKT of another kind is reported as an error. */
    geometryType?: GeometryKind;
    /** Shows the shape without tools and without editing, and makes the text field read-only. */
    readonly?: boolean;
    /** Shows the WKT text field, which is also the way to enter a shape without a pointer. */
    showText?: boolean;
    /** Style of the base map; see `MapView`. */
    styleUrl?: string;
    /** Longitude and latitude the map starts at when there is no shape yet. */
    center?: Position;
    /** Zoom the map starts at when there is no shape yet. */
    zoom?: number;
    /** Strings of the component; any key left out keeps its English default. Pass translations. */
    labels?: Partial<GeometryEditorLabels>;
    /** Strings of MapLibre's own controls; see `MapView`. */
    controlLabels?: Record<string, string>;
};
type __VLS_ModelProps = {
    /** The shape as WKT, in two dimensions: "POINT (11.35 46.49)". Drawing and editing write it; typing or setting it from outside redraws the shape. Empty text means no shape. */
    modelValue?: string;
};
type __VLS_PublicProps = __VLS_Props & __VLS_ModelProps;
declare const __VLS_export: import('vue').DefineComponent<__VLS_PublicProps, {}, {}, {}, {}, import('vue').ComponentOptionsMixin, import('vue').ComponentOptionsMixin, {
    "update:modelValue": (value: string) => any;
    validate: (error: GeometryEditorError | undefined) => any;
}, string, import('vue').PublicProps, Readonly<__VLS_PublicProps> & Readonly<{
    "onUpdate:modelValue"?: ((value: string) => any) | undefined;
    onValidate?: ((error: GeometryEditorError | undefined) => any) | undefined;
}>, {
    center: Position;
    readonly: boolean;
    labels: Partial<GeometryEditorLabels>;
    zoom: number;
    styleUrl: string;
    controlLabels: Record<string, string>;
    geometryType: "Point" | "LineString" | "Polygon";
    showText: boolean;
}, {}, {}, {}, string, import('vue').ComponentProvideOptions, false, {}, any>;
declare const _default: typeof __VLS_export;
export default _default;
