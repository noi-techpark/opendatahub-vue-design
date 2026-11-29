export interface LabLayer {
    id: string;
    letter: string;
    token: string;
    label: string;
}
export declare const labLayers: LabLayer[];
/** The first `count` layers; the lab's default is three, the stories on four and more layers use five. */
export declare const layersFor: (count: number) => LabLayer[];
export declare function labFeatures(layerCount?: number): {
    type: "Feature";
    id: string;
    properties: {
        id: string;
        layer: string;
    };
    geometry: {
        type: "Point";
        coordinates: [number, number];
    };
}[];
