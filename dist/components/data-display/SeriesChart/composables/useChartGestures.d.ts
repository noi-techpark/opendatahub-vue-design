import { ChartProps } from '../model/props';
import { ChartLayout } from './useChartLayout';
import { useChartReadout } from './useChartReadout';
type Readout = ReturnType<typeof useChartReadout>;
/**
 * How a person moves the cursor and reads the values: pointer, finger and
 * keyboard, the tooltip a desktop shows and the live reading a screen reader
 * hears.
 */
export declare const useChartGestures: (props: ChartProps, layout: ChartLayout, readout: Readout) => {
    hoverable: import('vue').Ref<boolean, boolean>;
    pointing: import('vue').Ref<boolean, boolean>;
    touched: import('vue').Ref<boolean, boolean>;
    liveReading: import('vue').Ref<string, string>;
    pointerY: import('vue').Ref<number | undefined, number | undefined>;
    tooltip: import('vue').ComputedRef<{
        left: string;
        top: string;
        right?: undefined;
    } | {
        right: string;
        top: string;
        left?: undefined;
    } | undefined>;
    tooltipSide: import('vue').ComputedRef<"left" | "right">;
    showTooltip: () => void;
    onPointerDown: (event: PointerEvent) => void;
    onPointerMove: (event: PointerEvent) => void;
    onPointerUp: (event: PointerEvent) => void;
    onPointerEnter: (event: PointerEvent) => void;
    endGesture: () => void;
    onKeyDown: (event: KeyboardEvent) => void;
};
export {};
