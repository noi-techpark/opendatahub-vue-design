import { Ref } from 'vue';
export type ChartCursor = Ref<number | undefined>;
export declare const provideChartCursor: (cursor?: ChartCursor) => ChartCursor;
export declare const useChartCursor: () => ChartCursor;
