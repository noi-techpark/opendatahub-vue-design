export interface ControlLook {
    size: 'md' | 'lg';
    block?: boolean;
    invalid: boolean;
}
/** The bordered box of the closed control, the same for the designed list, the searchable one and the native select. */
export declare function controlClasses({ size, block, invalid }: ControlLook): string[];
/** Left padding of the value, which makes room for the icon; the right one is set by what sits at the right edge. */
export declare function valueStart(size: 'md' | 'lg', hasIcon: boolean): string;
/** Right padding of the value: room for the chevron, and for the clear button when there is one. */
export declare function valueEnd(size: 'md' | 'lg', clearButton: boolean): string;
/** The open list's panel; each list adds its height cap and minimum width from its primitive's variables. */
export declare const listClasses = "z-50 overflow-hidden rounded-control border border-line-strong bg-surface text-ink shadow-[0_6px_16px_rgb(var(--color-ink)/0.12)]";
export declare const itemClasses = "relative flex min-h-9 [@media(any-pointer:coarse)]:min-h-touch cursor-pointer select-none items-center gap-2 rounded-inner px-3 text-body text-ink outline-none data-[highlighted]:bg-surface-muted data-[state=checked]:font-bold data-[disabled]:cursor-not-allowed data-[disabled]:text-ink-disabled";
/** An option's `description`, muted after its label; it dims with a disabled row. */
export declare const descriptionClasses = "min-w-0 truncate text-body-sm font-normal text-ink-muted [[data-disabled]_&]:text-ink-disabled";
/** The check mark of the chosen row, pushed to the row's end. */
export declare const indicatorClasses = "ml-auto flex text-accent";
