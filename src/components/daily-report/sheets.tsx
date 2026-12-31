import { DAILY_FIELDS, monthSummary, type DayValues } from "@/lib/daily-report";
import { DAILY_TEXTS, dailyNumber } from "@/lib/daily-report-texts";
import type { TransLang } from "@/lib/islamic-content";

const show = (number: (value: number) => string, value: number | undefined, check = false) =>
  value === undefined ? "" : check ? (value ? "✓" : "") : number(value);

interface MonthSheetProps {
  lang: TransLang;
  name: string;
  heading: string;
  /** Every day of the month, in order. */
  days: { date: string; values: DayValues }[];
  /** Makes each date a button that opens that day. */
  onPick?: (date: string) => void;
}

/** The month as a paper report sheet: a row for each day, totals at the foot. */
export function MonthSheet({ lang, name, heading, days, onPick }: MonthSheetProps) {
  const t = DAILY_TEXTS[lang];
  const number = dailyNumber(lang);
  const { filled, totals, averages } = monthSummary(days.map((d) => d.values));
  const cell = "border border-gray-300 px-1 py-0.5 text-center";
  return (
    <div className="bg-white p-4 text-gray-900" dir={lang === "ar" || lang === "ur" ? "rtl" : "ltr"}>
      <div className="mb-2 flex flex-wrap items-end justify-between gap-2">
        <h2 className="text-lg font-bold">{t.title} — {heading}</h2>
        <p className="text-sm">{t.name}: <strong>{name}</strong></p>
      </div>
      <table className="w-full border-collapse text-xs">
        <thead>
          <tr className="bg-emerald-50">
            <th scope="col" className={cell}>{t.date}</th>
            {DAILY_FIELDS.map((f) => (
              <th key={f.key} scope="col" className={cell}>{t.fields[f.key][1]}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {days.map((day) => (
            <tr key={day.date}>
              <th scope="row" className={`${cell} font-medium`}>
                {onPick ? (
                  <button type="button" onClick={() => onPick(day.date)} aria-label={day.date} className="min-h-6 min-w-6 font-medium text-emerald-800 underline">
                    {number(Number(day.date.slice(8)))}
                  </button>
                ) : (
                  number(Number(day.date.slice(8)))
                )}
              </th>
              {DAILY_FIELDS.map((f) => (
                <td key={f.key} className={cell}>{show(number, day.values[f.key], f.kind === "check")}</td>
              ))}
            </tr>
          ))}
        </tbody>
        <tfoot className="bg-emerald-50 font-semibold">
          <tr>
            <th scope="row" className={cell}>{t.total}</th>
            {DAILY_FIELDS.map((f) => (
              <td key={f.key} className={cell}>{show(number, totals[f.key])}</td>
            ))}
          </tr>
          <tr>
            <th scope="row" className={cell}>{t.average}</th>
            {DAILY_FIELDS.map((f) => (
              <td key={f.key} className={cell}>{show(number, averages[f.key])}</td>
            ))}
          </tr>
        </tfoot>
      </table>
      <p className="mt-2 text-xs text-gray-700">{t.daysFilled.replace("{n}", number(filled))}</p>
    </div>
  );
}

/** One day on a page, for the PDF. */
export function DaySheet({ lang, name, heading, values, note }: { lang: TransLang; name: string; heading: string; values: DayValues; note: string }) {
  const t = DAILY_TEXTS[lang];
  const number = dailyNumber(lang);
  return (
    <div className="bg-white p-10 text-gray-900" dir={lang === "ar" || lang === "ur" ? "rtl" : "ltr"}>
      <h2 className="text-2xl font-bold text-emerald-900">{t.title}</h2>
      <p className="mt-1 text-base">{heading}</p>
      <p className="text-base">{t.name}: <strong>{name}</strong></p>
      <table className="mt-6 w-full border-collapse text-base">
        <tbody>
          {DAILY_FIELDS.map((f) => (
            <tr key={f.key}>
              <th scope="row" className="border border-gray-300 px-3 py-2 text-start font-normal">{t.fields[f.key][0]}</th>
              <td className="w-32 border border-gray-300 px-3 py-2 text-center font-semibold">{show(number, values[f.key], f.kind === "check")}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <h3 className="mt-6 font-bold">{t.note}</h3>
      <p className="mt-2 min-h-24 whitespace-pre-wrap rounded border border-gray-300 p-3">{note}</p>
    </div>
  );
}
