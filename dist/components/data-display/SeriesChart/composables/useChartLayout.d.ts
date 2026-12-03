import { Ref } from 'vue';
import { ChartProps } from '../model/props';
import { ChartText } from '../model/text';
import { ChartSeriesModel } from './useChartSeries';
export declare const LANE_HEIGHT = 20;
export declare const MIN_PLOT_HEIGHT = 96;
/**
 * Where everything sits in the plot: margins from the axis labels, the y
 * axes per unit, the time scale, the lines, the lanes of text bands and the
 * time ticks.
 */
export declare const useChartLayout: (props: ChartProps, series: ChartSeriesModel, host: {
    width: Ref<number>;
    height: Ref<number>;
}, text: Ref<ChartText>) => {
    width: import('vue').ComputedRef<number>;
    height: import('vue').ComputedRef<number>;
    top: import('vue').ComputedRef<4 | 22>;
    axisY: import('vue').ComputedRef<number>;
    ml: import('vue').ComputedRef<number>;
    mr: import('vue').ComputedRef<number>;
    plotW: import('vue').ComputedRef<number>;
    plotH: import('vue').ComputedRef<number>;
    x: (time: number) => number;
    axes: import('vue').ComputedRef<{
        unit: string;
        name: string;
        side: "left" | "right";
        scale: import('../model/scales').LinearScale;
        labels: string[];
        y: (v: number) => number;
    }[]>;
    axisFor: (unit: string) => {
        unit: string;
        name: string;
        side: "left" | "right";
        scale: import('../model/scales').LinearScale;
        labels: string[];
        y: (v: number) => number;
    } | undefined;
    lines: import('vue').ComputedRef<{
        key: string;
        style: import('../model/seriesStyle').SeriesStyle;
        decimated: boolean;
        d: string;
        dots: {
            x: number;
            y: number;
        }[];
    }[]>;
    lanes: import('vue').ComputedRef<{
        key: string;
        label: string;
        y: number;
        segments: {
            x: number;
            width: number;
            tint: import('../model/seriesStyle').BandTint;
            labelled: boolean;
            title: string;
            from: number;
            to: number;
            value: string;
        }[];
    }[]>;
    ticks: import('vue').ComputedRef<import('../model/timeTicks').TimeTick[]>;
    nowX: import('vue').ComputedRef<number | null>;
};
export type ChartLayout = ReturnType<typeof useChartLayout>;
