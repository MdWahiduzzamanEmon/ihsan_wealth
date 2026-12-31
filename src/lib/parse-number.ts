/** Bangla, Arabic and Urdu digits (and the Arabic decimal mark) written the ASCII way. */
export const toAsciiDigits = (text: string) =>
  text
    .replace(/[০-৯]/g, (d) => String(d.charCodeAt(0) - 0x09e6))
    .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660))
    .replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 0x06f0))
    .replace(/٫/g, ".");

/** Reads a number as people type it: any of those digits, and grouping or decimal commas. */
export function parseNumber(text: string): number | null {
  let plain = toAsciiDigits(text).replace(/\s/g, "");
  // "1.500,50", as written in Turkish and Indonesian: the dots group and the comma is the decimal mark.
  if (/^\d{1,3}(\.\d{3})+,\d{1,2}$/.test(plain)) plain = plain.replace(/\./g, "");
  // One comma before one or two digits is a decimal comma ("6,5"); any other comma groups digits.
  if (/^(\d+,\d{1,2}|0,\d+)$/.test(plain)) plain = plain.replace(",", ".");
  plain = plain.replace(/[,،]/g, "");
  if (!/^\d*\.?\d+$|^\d+\.$/.test(plain)) return null;
  return Number(plain);
}
