type TabPosition = 'start' | 'center' | 'end';
type __VLS_Props = {
    /** Heading in the header and the dialog's accessible name; kept as a screen-reader-only title when `headerless`. */
    title: string;
    /** `bottom` is a sheet that rises from the lower edge, for narrow screens. */
    side?: 'left' | 'right' | 'bottom';
    /** Width of a side drawer: `md` is 360px, `lg` is 520px. */
    size?: 'md' | 'lg';
    /** Accessible name of the close button; pass a translation. */
    closeLabel?: string;
    /** For content that brings its own close control; the title stays for assistive technology. */
    headerless?: boolean;
    /**
     * `false` floats the drawer over the page below the app header, without overlay, focus trap or
     * scroll lock: the page stays usable and keeps its layout, and only the close button or Esc
     * pressed inside the drawer closes it. A non-modal bottom sheet is at most 60% of the viewport.
     */
    modal?: boolean;
    /** Offers a button in the header that folds a non-modal drawer into a tab at its edge (`v-model:minimized`). */
    minimizable?: boolean;
    /** Accessible name of the minimize button; pass a translation. */
    minimizeLabel?: string;
    /**
     * Where the tab of a minimized drawer sits along its edge: `start` is the top of a side drawer,
     * just below the app header, or the left of a bottom sheet. Unset, a side drawer's tab sits at
     * the `end` and a bottom sheet's at the `center`.
     */
    tabPosition?: TabPosition;
    /** `accent` fills the tab with the accent green, for a tab that must not be missed. */
    tabTone?: 'neutral' | 'accent';
};
type __VLS_Slots = {
    /** Scrollable body of the drawer. */
    default?: () => unknown;
    /** Pinned bar below the body for actions such as apply or save; omitted when empty. */
    footer?: () => unknown;
    /** Text of the tab a minimized drawer leaves at its edge; the title when empty. */
    tab?: () => unknown;
};
type __VLS_ModelProps = {
    /** Whether the drawer is shown; bind with `v-model:open`, updated when the user closes it via the button, overlay or Escape. */
    'open'?: boolean;
    /** A minimized drawer keeps its content, hidden, and leaves a tab that restores it; non-modal only. */
    'minimized'?: boolean;
};
type __VLS_PublicProps = __VLS_Props & __VLS_ModelProps;
declare const __VLS_base: import('vue').DefineComponent<__VLS_PublicProps, {}, {}, {}, {}, import('vue').ComponentOptionsMixin, import('vue').ComponentOptionsMixin, {
    escapeKeyDown: (event: KeyboardEvent) => any;
    "update:open": (value: boolean) => any;
    "update:minimized": (value: boolean) => any;
}, string, import('vue').PublicProps, Readonly<__VLS_PublicProps> & Readonly<{
    onEscapeKeyDown?: ((event: KeyboardEvent) => any) | undefined;
    "onUpdate:open"?: ((value: boolean) => any) | undefined;
    "onUpdate:minimized"?: ((value: boolean) => any) | undefined;
}>, {
    size: "md" | "lg";
    side: "left" | "right" | "bottom";
    closeLabel: string;
    modal: boolean;
    minimizeLabel: string;
    tabTone: "neutral" | "accent";
}, {}, {}, {}, string, import('vue').ComponentProvideOptions, false, {}, any>;
declare const __VLS_export: __VLS_WithSlots<typeof __VLS_base, __VLS_Slots>;
declare const _default: typeof __VLS_export;
export default _default;
type __VLS_WithSlots<T, S> = T & {
    new (): {
        $slots: S;
    };
};
