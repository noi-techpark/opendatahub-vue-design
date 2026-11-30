export interface ClusterMember {
    id: string;
    label: string;
}
type __VLS_Props = {
    members: ClusterMember[];
    zoomLabel: string;
    moreLabel: string;
    /** Shown when the list holds only some of the places. */
    partial?: string;
    more: boolean;
    loading: boolean;
    selected?: string;
};
declare const __VLS_export: import('vue').DefineComponent<__VLS_Props, {}, {}, {}, {}, import('vue').ComponentOptionsMixin, import('vue').ComponentOptionsMixin, {
    more: () => any;
    zoom: () => any;
    choose: (member: ClusterMember) => any;
}, string, import('vue').PublicProps, Readonly<__VLS_Props> & Readonly<{
    onMore?: (() => any) | undefined;
    onZoom?: (() => any) | undefined;
    onChoose?: ((member: ClusterMember) => any) | undefined;
}>, {}, {}, {}, {}, string, import('vue').ComponentProvideOptions, false, {}, any>;
declare const _default: typeof __VLS_export;
export default _default;
