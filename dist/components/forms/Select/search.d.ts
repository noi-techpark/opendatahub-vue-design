/** A text folded for matching, with the index in the original text of every folded character. */
export interface FoldedText {
    text: string;
    origin: number[];
}
/** Case and accents do not count: "citta" finds "Città", "BOZEN" finds "Bozen". */
export declare function fold(text: string): FoldedText;
export declare function foldQuery(text: string): string;
/** The part of `label` that matches the folded query, as `[before, match, after]`, or null. */
export declare function splitMatch(label: FoldedText, original: string, query: string): [string, string, string] | null;
