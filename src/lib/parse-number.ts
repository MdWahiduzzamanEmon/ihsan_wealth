/** Reads a number as people type it: Bangla or Arabic digits and grouping commas included. */
export function parseNumber(text: string): number | null {
  const plain = text
    .replace(/[০-৯]/g, (d) => String(d.charCodeAt(0) - 0x09e6))
    .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660))
    .replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 0x06f0))
    .replace(/[,،\s]/g, "")
    .replace(/٫/g, ".");
  if (!/^\d*\.?\d+$|^\d+\.$/.test(plain)) return null;
  return Number(plain);
}
