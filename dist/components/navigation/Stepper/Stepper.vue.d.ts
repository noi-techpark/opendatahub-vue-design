export interface StepperStep {
    /** Step name; also the step's key, so keep labels unique. */
    label: string;
    /** Shown under the label; steps not reached yet show the placeholder. */
    date?: string;
}
type __VLS_Props = {
    /** Steps in order; laid out vertically on small screens and horizontally from `md` up. */
    steps: StepperStep[];
    /** Index of the step in progress; earlier steps are done, later ones pending. */
    current: number;
    /** Accessible name of the list; give it when the page has several processes or the purpose is not obvious from context. */
    label?: string;
    /** Text under steps not reached yet, standing in for their date. */
    placeholder?: string;
};
declare const __VLS_export: import('vue').DefineComponent<__VLS_Props, {}, {}, {}, {}, import('vue').ComponentOptionsMixin, import('vue').ComponentOptionsMixin, {}, string, import('vue').PublicProps, Readonly<__VLS_Props> & Readonly<{}>, {
    placeholder: string;
}, {}, {}, {}, string, import('vue').ComponentProvideOptions, false, {}, any>;
declare const _default: typeof __VLS_export;
export default _default;
