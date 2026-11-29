import { MapGroup, MapGrouping, MapLayerFeature } from './contract';
/** Groups from `parentId`: a feature naming another feature's `id` joins that feature's group. */
export declare function groupByParentId(features: readonly MapLayerFeature[]): MapGroup[];
/** Groups features that share a coordinate (analytics-v2's rule): `epsilon` degrees apart still count as one place. */
export declare function groupByCoordinate(features: readonly MapLayerFeature[], { epsilon }?: {
    epsilon?: number;
}): MapGroup[];
/** Groups features whose property `key` (the tile attribute `parent`, `parent_station`) names the id of another feature, or any shared value. */
export declare function groupByProperty(features: readonly MapLayerFeature[], key: string): MapGroup[];
/** The ids a group is made of: its children and its parent. */
export declare const membersOfGroup: (group: MapGroup) => string[];
/** Every group of the page: those the features name through `parentId` and those a `grouping` function returns. Without either, none; a set of fewer than two places is not a group. */
export declare function resolveGroups(features: readonly MapLayerFeature[], grouping?: MapGrouping): MapGroup[];
