/** Titles named in full; a longer list names all but the last of these and counts the rest. */
export declare const NAMED_LAYERS = 3;
export interface ZoomNotice {
    /** Distinct titles of the layers that draw nothing yet, in layer order. */
    titles: string[];
    /** The lowest `minzoom` among them: the zoom the button goes to. */
    minzoom: number;
}
/** The tile layers whose `minzoom` lies above `zoom`; undefined when every one draws. Layers with one title are named once. */
export declare function zoomNotice(tiles: readonly {
    layerId: string;
    minzoom?: number;
}[], zoom: number, titleOf: (layerId: string) => string): ZoomNotice | undefined;
/** Titles as one phrase in `locale`'s conjunction ("Routes, Stops and 2 more"): beyond `NAMED_LAYERS` the first ones stay and `more` says how many are left. */
export declare function layersPhrase(titles: readonly string[], locale: string | undefined, more: (count: number) => string): string;
