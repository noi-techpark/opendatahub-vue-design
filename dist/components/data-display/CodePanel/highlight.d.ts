/** Languages `CodePanel` can colour. */
export declare const highlightLanguages: readonly ["bash", "go", "java", "javascript", "json", "python", "xml"];
export type HighlightLanguage = (typeof highlightLanguages)[number];
/**
 * The code as one HTML string per line, or undefined when the language is unknown. The HTML is highlight.js
 * output, which escapes the code; a token that spans lines is closed at each line end and reopened on the next,
 * so every line stands alone.
 */
export declare function highlightLines(code: string, language: string | undefined): string[] | undefined;
