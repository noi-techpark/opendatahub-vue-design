export interface SelectOption {
    /** Identifier written to the model when the option is chosen. */
    value: string;
    /** Visible text of the option. */
    label: string;
    /** Shows the option but makes it unselectable. */
    disabled?: boolean;
    /** Shorter text for the closed control, such as a language code; the list and screen readers keep `label`. Not used by a `searchable` select, whose field shows the label it edits. */
    short?: string;
    /** Muted second text after the label in the designed list, such as the kind of the record; the native picker of a touch screen leaves it out. */
    description?: string;
}
export declare const toItem: (value: string) => string;
export declare const fromItem: (value: string) => string;
