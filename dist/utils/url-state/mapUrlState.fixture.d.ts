import { MapUrlFields } from './mapUrlState';
export declare const mapFields: {
    layers: import('./codecs').Codec<string[] | undefined>;
    map: import('./codecs').Codec<import('./geo').MapViewport | undefined>;
    sel: import('./codecs').Codec<import('./geo').Selection | undefined>;
};
export declare const mapNames: MapUrlFields<'layers', 'map', 'sel'>;
