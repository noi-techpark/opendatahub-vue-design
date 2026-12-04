import { SelectOption } from './option';
type __VLS_Props = {
    id: string;
    /** Accessible name of the list. */
    label: string;
    options: SelectOption[];
    /** The bordered control the list lines up with and whose dialog it opens in. */
    control: HTMLElement | null;
    to?: string | HTMLElement;
    prefix?: string;
    disabled: boolean;
    required: boolean;
    /** Left padding of whatever comes first, the prefix or the text. */
    startClass: string;
    endClass: string;
    allowCustom: boolean;
    emptyText: string;
    customLabel: string;
    moreLabel: string;
};
type __VLS_ModelProps = {
    modelValue?: string;
};
type __VLS_PublicProps = __VLS_Props & __VLS_ModelProps;
declare const __VLS_export: import('vue').DefineComponent<__VLS_PublicProps, {
    focus: () => void | undefined;
}, {}, {}, {}, import('vue').ComponentOptionsMixin, import('vue').ComponentOptionsMixin, {
    search: (text: string) => any;
    "update:modelValue": (value: string | undefined) => any;
}, string, import('vue').PublicProps, Readonly<__VLS_PublicProps> & Readonly<{
    onSearch?: ((text: string) => any) | undefined;
    "onUpdate:modelValue"?: ((value: string | undefined) => any) | undefined;
}>, {}, {}, {}, {}, string, import('vue').ComponentProvideOptions, false, {}, any>;
declare const _default: typeof __VLS_export;
export default _default;
