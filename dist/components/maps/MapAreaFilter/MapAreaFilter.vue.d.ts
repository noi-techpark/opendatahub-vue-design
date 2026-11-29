import { Bbox, MultiPolygonGeometry, PolygonGeometry, Position } from '../../../utils/maps/types';
import { MapPoint } from '../MapView/MapView.vue';
export interface AreaFilterValue {
    /** The area as a GeoJSON geometry in WGS 84, rings closed, simplified to the limits of an Open Data Hub search (5 decimals, at most 250 vertices, 10 polygons); a rectangle has five positions. A MultiPolygon comes only from the WKT field. */
    geometry: PolygonGeometry | MultiPolygonGeometry;
    /** West, south, east and north edges of the area, for APIs that filter by bounding box. */
    bbox: Bbox;
    /** The area as WKT, POLYGON or MULTIPOLYGON, longitude then latitude, within the API's 5,000 characters: what `GET /v1/datasets?shape=` takes. Absent on a value built by hand; set it with `simplifyShape`. */
    wkt?: string;
    /** Set when drawing or typing gave more vertices than the API takes and the area was simplified: the counts before and after. */
    simplified?: {
        from: number;
        to: number;
    };
}
export interface MapAreaFilterLabels {
    /** Accessible name of the map. */
    map: string;
    /** Button that starts drawing a rectangle. */
    drawRectangle: string;
    /** Button that starts drawing a polygon. */
    drawPolygon: string;
    /** Button that stops drawing without keeping an unfinished shape. */
    cancel: string;
    /** Button that removes the area. */
    clear: string;
    /** Legend of the group of fields that set an area without a pointer. */
    coordinates: string;
    /** Label of the west edge field. */
    west: string;
    /** Label of the south edge field. */
    south: string;
    /** Label of the east edge field. */
    east: string;
    /** Label of the north edge field. */
    north: string;
    /** Button that applies the coordinate fields as a rectangle. */
    apply: string;
    /** Error when west is not left of east or south not below north. */
    invalidBounds: string;
    /** Error under a coordinate field that is empty or not a number. */
    invalidNumber: string;
    /** Error under a coordinate field outside longitudes -180 to 180 or latitudes -90 to 90. */
    outOfRange: string;
    /** Instruction while a rectangle is being drawn. */
    hintRectangle: string;
    /** Instruction while a polygon is being drawn. */
    hintPolygon: string;
    /** What the fields below do and that they reach every result the drawing tools do. */
    hintManual: string;
    /** Label of the field that takes a polygon as WKT. */
    wkt: string;
    /** Example and format shown with the WKT field. */
    wktHint: string;
    /** Button that applies the WKT field. */
    applyWkt: string;
    /** Button that fills the fields with the area the map shows. */
    currentView: string;
    /** Error: the WKT field is empty. */
    errorEmpty: string;
    /** Error: the WKT text is not well formed. */
    errorSyntax: string;
    /** Error: the WKT is a geometry other than POLYGON or MULTIPOLYGON. */
    errorUnsupported: string;
    /** Error: a longitude or latitude is out of range. */
    errorRange: string;
    /** Error: a ring has fewer than four positions. */
    errorTooFewPositions: string;
    /** Error: a ring does not end where it starts. */
    errorOpenRing: string;
    /** Error: the text starts with `SRID=`, which the API does not take. */
    errorSrid: string;
    /** Error: more than 10 polygons. */
    errorTooManyPolygons: string;
    /** Error: the area cannot be simplified to 250 vertices. */
    errorTooManyVertices: string;
    /** Error: the area cannot be written in 5,000 characters. */
    errorTooLong: string;
    /** Error: simplifying left nothing of the area. */
    errorCollapsed: string;
    /** Announced when a rectangle is set. */
    announceRectangle: string;
    /** Announced when a polygon is set; `{count}` is the number of vertices. */
    announcePolygon: string;
    /** Announced when a polygon was simplified; `{count}` is the vertices now, `{from}` before. */
    announceSimplified: string;
    /** Announced when the area is removed. */
    announceCleared: string;
    /** Announced when an area is refused; `{reason}` is the error text. */
    announceInvalid: string;
}
type __VLS_Props = {
    /** Places to show as context, display-only. The filter itself is the area; apply it to your own data, for example with `withinArea`. */
    points?: MapPoint[];
    /** Shapes offered in the toolbar. */
    tools?: Array<'rectangle' | 'polygon'>;
    /** Buttons that fill the fields with an area, such as "South Tyrol"; the current view is always offered. */
    presets?: Array<{
        label: string;
        bbox: Bbox;
    }>;
    /** Style of the base map; see `MapView`. */
    styleUrl?: string;
    /** Longitude and latitude the map starts at. */
    center?: Position;
    /** Zoom the map starts at. */
    zoom?: number;
    /** Strings of the component; any key left out keeps its English default. Pass translations. */
    labels?: Partial<MapAreaFilterLabels>;
    /** Strings of MapLibre's own controls; see `MapView`. */
    controlLabels?: Record<string, string>;
};
type __VLS_ModelProps = {
    /** The area to filter by, or undefined for no area. Drawing, editing, clearing, the coordinate fields and the WKT field write it; setting it from outside redraws the shape. */
    modelValue?: AreaFilterValue | undefined;
};
type __VLS_PublicProps = __VLS_Props & __VLS_ModelProps;
declare const __VLS_export: import('vue').DefineComponent<__VLS_PublicProps, {}, {}, {}, {}, import('vue').ComponentOptionsMixin, import('vue').ComponentOptionsMixin, {
    "update:modelValue": (value: AreaFilterValue | undefined) => any;
}, string, import('vue').PublicProps, Readonly<__VLS_PublicProps> & Readonly<{
    "onUpdate:modelValue"?: ((value: AreaFilterValue | undefined) => any) | undefined;
}>, {
    points: MapPoint[];
    center: Position;
    labels: Partial<MapAreaFilterLabels>;
    tools: ("polygon" | "rectangle")[];
    presets: {
        label: string;
        bbox: Bbox;
    }[];
    zoom: number;
    styleUrl: string;
    controlLabels: Record<string, string>;
}, {}, {}, {}, string, import('vue').ComponentProvideOptions, false, {}, any>;
declare const _default: typeof __VLS_export;
export default _default;
