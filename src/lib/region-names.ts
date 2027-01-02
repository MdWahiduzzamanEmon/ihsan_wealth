/** A country or currency as a Bangla reader names it; other languages keep the app's own names. */
const named = (type: "region" | "currency", code: string, fallback: string, lang: string) =>
  (lang === "bn" && new Intl.DisplayNames("bn", { type }).of(code)) || fallback;

export const countryName = (code: string, name: string, lang: string) => (code === "EU" ? (lang === "bn" ? "ইউরোপ" : name) : named("region", code, name, lang));
export const currencyName = (code: string, lang: string) => named("currency", code, code, lang);
