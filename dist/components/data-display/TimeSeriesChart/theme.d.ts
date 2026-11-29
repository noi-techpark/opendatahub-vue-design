export interface ChartTheme {
    ink: string;
    inkMuted: string;
    inkSubtle: string;
    line: string;
    surface: string;
    fontFamily: string;
    /** `--color-chart-1` to `--color-chart-8`, in order. */
    palette: string[];
}
export declare function readTheme(root: Element): ChartTheme;
/** Resolves any CSS colour, including `rgb(var(--color-chart-3))`, to a value a canvas accepts. */
export declare function resolveColour(root: HTMLElement, value: string): string;
