/** One spelling for both sides of a search: য় typed as one letter or two, and the Turkish dotted İ. */
export const fold = (text: string) => text.normalize("NFC").toLowerCase().replace(/\u0307/g, "");
