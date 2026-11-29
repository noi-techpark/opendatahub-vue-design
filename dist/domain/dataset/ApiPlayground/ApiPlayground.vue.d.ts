import { CodeTab } from '../../../components/data-display/CodePanel/CodePanel.vue';
import { SelectOption } from '../../../components/forms/Select/Select.vue';
export type PlaygroundMode = 'api' | 'embed';
type __VLS_Props = {
    /** Heading of the playground card, rendered as an `h2`; defaults to "Try the API". */
    title?: string;
    /** Supporting line under the title, e.g. what the endpoints return. */
    description?: string;
    /** Choices of the endpoint dropdown; the selected value is bound through `v-model:endpoint`. */
    endpoints: SelectOption[];
    /** Names of the editable parameters, in display order. */
    parameters: string[];
    /** One block per tab: the response, then the same call as code. */
    outputs: CodeTab[];
    /** Snippet drawn on the Embed tab. */
    embedCode: string;
    /** Status line of the last response, e.g. `200 OK · 142 ms`. */
    status?: string;
    /** The dataset needs permission: the request panel is replaced by `locked`. */
    disabled?: boolean;
    /** Text of the locked state; pass a translation. */
    lockedMessage?: string;
    /** Text of the submit button; pass a translation. */
    sendLabel?: string;
    /** Label of the endpoint dropdown and the heading above it; pass a translation. */
    endpointLabel?: string;
    /** Legend of the parameter inputs; pass a translation. */
    parametersLabel?: string;
    /** Accessible name of the API / Embed switch; pass a translation. */
    modeLabel?: string;
    /** Name of the snippet on the Embed tab; pass a translation. */
    embedLabel?: string;
    /** Name of the response and code panel; pass a translation. */
    outputLabel?: string;
};
type __VLS_Slots = {
    /** Next to the send button, e.g. the invitation to register. */
    hint?: () => unknown;
    /** Action of the locked state, e.g. Request access. */
    locked?: () => unknown;
};
type __VLS_ModelProps = {
    /** Active view: `api` shows the request form and response, `embed` the embed snippet. */
    'mode'?: PlaygroundMode;
    /** Value of the selected endpoint option. */
    'endpoint'?: string;
    /** Parameter values keyed by name; entries missing here render as empty inputs. */
    'values'?: Record<string, string>;
    /** `value` of the `outputs` tab currently shown. */
    'output'?: string;
};
type __VLS_PublicProps = __VLS_Props & __VLS_ModelProps;
declare const __VLS_base: import('vue').DefineComponent<__VLS_PublicProps, {}, {}, {}, {}, import('vue').ComponentOptionsMixin, import('vue').ComponentOptionsMixin, {
    send: () => any;
    "update:mode": (value: PlaygroundMode) => any;
    "update:endpoint": (value: string | undefined) => any;
    "update:values": (value: Record<string, string>) => any;
    "update:output": (value: string | undefined) => any;
}, string, import('vue').PublicProps, Readonly<__VLS_PublicProps> & Readonly<{
    onSend?: (() => any) | undefined;
    "onUpdate:mode"?: ((value: PlaygroundMode) => any) | undefined;
    "onUpdate:endpoint"?: ((value: string | undefined) => any) | undefined;
    "onUpdate:values"?: ((value: Record<string, string>) => any) | undefined;
    "onUpdate:output"?: ((value: string | undefined) => any) | undefined;
}>, {
    title: string;
    lockedMessage: string;
    sendLabel: string;
    endpointLabel: string;
    parametersLabel: string;
    modeLabel: string;
    embedLabel: string;
    outputLabel: string;
}, {}, {}, {}, string, import('vue').ComponentProvideOptions, false, {}, any>;
declare const __VLS_export: __VLS_WithSlots<typeof __VLS_base, __VLS_Slots>;
declare const _default: typeof __VLS_export;
export default _default;
type __VLS_WithSlots<T, S> = T & {
    new (): {
        $slots: S;
    };
};
