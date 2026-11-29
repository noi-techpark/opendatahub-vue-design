export type AttributionCollapse = 'interaction' | 'timeout' | 'never';
export type AttributionOption = 'auto' | 'full' | 'compact' | {
    custom?: string;
    collapse?: AttributionCollapse;
};
export interface AttributionPlan {
    /** MapLibre's compact control: a button that folds the text away. */
    compact: boolean;
    /** Folded from the first frame (the `compact` form). */
    foldedAtStart: boolean;
    /** Folds this many milliseconds after the start, when set. */
    foldAfter?: number;
    /** Text of the caller, appended; escaped, never parsed as markup. */
    custom?: string;
}
export declare const FOLD_AFTER_MS = 5000;
export declare function attributionPlan(option: AttributionOption | undefined): AttributionPlan;
export declare const osmCopyright = "https://www.openstreetmap.org/copyright";
/** The credit appended when a style leaves OpenStreetMap out. */
export declare const osmCredit = "<a href=\"https://www.openstreetmap.org/copyright\" target=\"_blank\" rel=\"noopener noreferrer\">\u00A9 OpenStreetMap contributors</a>";
export declare const escapeText: (value: string) => string;
/** Whether the rendered attribution names OpenStreetMap and links its licence. */
export declare function hasOsmCredit(container: Element): boolean;
