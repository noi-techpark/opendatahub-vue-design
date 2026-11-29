export declare const HEAD = 49;
export declare const MIN_SCALE = 0.58;
export declare const MAX_SCALE = 0.92;
export interface Satellite {
    /** Pixels right of the centre's head. */
    dx: number;
    /** Pixels below the centre's head. */
    dy: number;
    scale: number;
}
export interface RingLayout {
    satellites: Satellite[];
    /** Distance from the centre to the farthest satellite. */
    extent: number;
    /** Radius of the first ring. */
    inner: number;
}
/** Positions for `count` satellites, the first at the top and clockwise from there. */
export declare function ringLayout(count: number): RingLayout;
