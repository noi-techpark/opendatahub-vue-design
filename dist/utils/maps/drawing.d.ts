import { Map as MapLibreMap } from 'maplibre-gl';
import { MapGeometry } from './types';
export type DrawTool = 'point' | 'linestring' | 'polygon' | 'rectangle';
export interface DrawingOptions {
    /** Lets the finished shape be reshaped: drag it, drag a vertex, add one at a midpoint, delete one. */
    editable: boolean;
    /** The shape changed: drawn to completion or edited. `undefined` when it was removed. */
    onChange: (geometry: MapGeometry | undefined, origin: 'draw' | 'edit') => void;
    /** The tool in use finished its shape or was cancelled, so no tool is active any more. */
    onIdle?: () => void;
}
/** The one drawing core behind the area filter and the geometry editor: one shape at a time on a MapLibre map. */
export interface Drawing {
    /** Starts drawing a new shape; finishing it replaces the current one. */
    start: (tool: DrawTool) => void;
    /** Leaves the active tool; an unfinished shape is dropped. */
    cancel: () => void;
    /** Replaces the current shape without emitting a change; `tool` names the mode that edits it (a polygon edits as a rectangle only when it was drawn as one). */
    show: (geometry: MapGeometry | undefined, tool?: DrawTool) => void;
    /** Removes the shape and emits a change. */
    clear: () => void;
    destroy: () => void;
}
/**
 * Attaches terra-draw to a map whose style is loaded. Both libraries are imported here, on first
 * use, so a page that only shows markers never loads the drawing code.
 */
export declare function createDrawing(map: MapLibreMap, element: Element, options: DrawingOptions): Promise<Drawing>;
