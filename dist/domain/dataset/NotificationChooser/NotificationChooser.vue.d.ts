export interface NotificationChoice {
    /** Value stored in `selected`; also the suffix of the `detail-<id>` slot. */
    id: string;
    /** Checkbox label naming the notification type. */
    label: string;
    /** Helper text under the label, linked to the checkbox as its description. */
    description: string;
    /** Unticks the choice and blocks it, e.g. for an archived dataset; give `disabledReason` to say why. */
    disabled?: boolean;
    /** Why a choice cannot be picked; shown as its description and as a tooltip. */
    disabledReason?: string;
    /** Draws a divider above the choice, to set apart the one that needs extra input. */
    separated?: boolean;
}
export interface DeliveryChoice {
    /** Value stored in the `delivery` model. */
    id: string;
    /** Channel name drawn on the chip, e.g. "Email". */
    label: string;
}
type __VLS_Props = {
    /** Notification types offered as checkboxes; the `selected` model holds the ticked ids. */
    choices: NotificationChoice[];
    /** Delivery channels offered as chips (e.g. email); the group is hidden when empty. */
    deliveries?: DeliveryChoice[];
    /** Heading of the chooser; pass a translation. */
    title?: string;
    /** Explanation under the heading, including the bookmark requirement; pass a translation. */
    intro?: string;
    /** Legend of the delivery chips; pass a translation. */
    deliveryLabel?: string;
    /** Text of the save button; pass a translation. */
    saveLabel?: string;
    /** Text of the link to the account-wide settings; pass a translation. */
    manageLabel?: string;
    /** Target of the account-wide settings link. */
    manageHref?: string;
};
type __VLS_Slots = {
    /** Extra input for one choice, named `detail-<id>`: a duration, a threshold. */
    [detail: `detail-${string}`]: () => unknown;
};
type __VLS_ModelProps = {
    /** Ids of the ticked choices; disabled choices are shown unticked whatever is stored here. */
    'selected'?: string[];
    /** Ids of the active delivery channels. */
    'delivery'?: string[];
};
type __VLS_PublicProps = __VLS_Props & __VLS_ModelProps;
declare const __VLS_base: import('vue').DefineComponent<__VLS_PublicProps, {}, {}, {}, {}, import('vue').ComponentOptionsMixin, import('vue').ComponentOptionsMixin, {
    "update:selected": (value: string[]) => any;
    save: () => any;
    "update:delivery": (value: string[]) => any;
}, string, import('vue').PublicProps, Readonly<__VLS_PublicProps> & Readonly<{
    "onUpdate:selected"?: ((value: string[]) => any) | undefined;
    onSave?: (() => any) | undefined;
    "onUpdate:delivery"?: ((value: string[]) => any) | undefined;
}>, {
    title: string;
    deliveries: DeliveryChoice[];
    intro: string;
    deliveryLabel: string;
    saveLabel: string;
    manageLabel: string;
    manageHref: string;
}, {}, {}, {}, string, import('vue').ComponentProvideOptions, false, {}, any>;
declare const __VLS_export: __VLS_WithSlots<typeof __VLS_base, __VLS_Slots>;
declare const _default: typeof __VLS_export;
export default _default;
type __VLS_WithSlots<T, S> = T & {
    new (): {
        $slots: S;
    };
};
