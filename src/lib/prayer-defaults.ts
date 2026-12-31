import { TIMEZONE_TO_COUNTRY } from "@/lib/constants";

export type AsrJuristic = "standard" | "hanafi";
export interface PrayerSettings {
  method: string;
  asr: AsrJuristic;
}

/** Where most Sunni Muslims follow the Hanafi school, and so read Asr at its later time. */
const HANAFI_COUNTRIES = new Set(["BD", "PK", "IN"]);

const METHOD_BY_COUNTRY: Record<string, string> = {
  BD: "KARACHI", PK: "KARACHI", IN: "KARACHI",
  US: "ISNA", CA: "ISNA",
  SA: "MAKKAH", AE: "MAKKAH", QA: "MAKKAH", KW: "MAKKAH", BH: "MAKKAH", OM: "MAKKAH", JO: "MAKKAH",
  EG: "EGYPT", NG: "EGYPT",
  ID: "KEMENAG",
};

/** The country the device's clock is in, else the one chosen in the app. Every clock of the Hanafi
 *  countries is in the list, so an unlisted one is not theirs, whatever the app's default says. */
export const localCountry = (chosen: string) =>
  TIMEZONE_TO_COUNTRY[Intl.DateTimeFormat().resolvedOptions().timeZone] ?? (HANAFI_COUNTRIES.has(chosen) ? "" : chosen);

export const defaultPrayerSettings = (country: string): PrayerSettings => ({
  method: METHOD_BY_COUNTRY[country] ?? "MWL",
  asr: HANAFI_COUNTRIES.has(country) ? "hanafi" : "standard",
});
