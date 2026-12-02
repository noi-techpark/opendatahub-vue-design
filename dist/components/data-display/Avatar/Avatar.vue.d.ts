export type AvatarSize = 'sm' | 'md' | 'lg';
export type AvatarTone = 'success' | 'dark' | 'outline';
type __VLS_Props = {
    /** One or two letters, drawn uppercase; `initialsOf` derives them from a name. */
    initials: string;
    /** Diameter step; `sm` fits dense rows, `lg` suits profile headers. */
    size?: AvatarSize;
    /** `success` is the default tinted fill; `dark` and `outline` give contrast on tinted or plain surfaces. */
    tone?: AvatarTone;
    /** Accessible name; without it the avatar is decorative and the adjacent text names the person. */
    label?: string;
};
declare const __VLS_export: import('vue').DefineComponent<__VLS_Props, {}, {}, {}, {}, import('vue').ComponentOptionsMixin, import('vue').ComponentOptionsMixin, {}, string, import('vue').PublicProps, Readonly<__VLS_Props> & Readonly<{}>, {
    size: AvatarSize;
    tone: AvatarTone;
}, {}, {}, {}, string, import('vue').ComponentProvideOptions, false, {}, any>;
declare const _default: typeof __VLS_export;
export default _default;
