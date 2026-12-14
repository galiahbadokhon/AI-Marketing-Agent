/** Number formats for Modules C + D. Latin digits in both languages, like the rest of Tempo (NFR-07). */
import type { Lang } from "../types";

const loc = (lang: Lang) => (lang === "ar" ? "ar-SA-u-nu-latn" : "en-GB");

/** 1.24M · 384K · 15,680 */
export function compact(n: number, lang: Lang) {
  if (Math.abs(n) < 10000) return int(n, lang);
  return new Intl.NumberFormat(lang === "ar" ? loc(lang) : "en-US", { notation: "compact", maximumFractionDigits: Math.abs(n) >= 1e6 ? 2 : 1 }).format(n);
}
export const int = (n: number, lang: Lang) => new Intl.NumberFormat(loc(lang), { maximumFractionDigits: 0 }).format(n);
export const dec = (n: number, lang: Lang, digits = 1) => new Intl.NumberFormat(loc(lang), { maximumFractionDigits: digits, minimumFractionDigits: 0 }).format(n);
export const pct = (n: number, lang: Lang, digits = 1) => `${dec(n, lang, digits)}%`;
/** "12.4" for a change in percent (no sign; the arrow shows the direction). */
export const absPct = (n: number, lang: Lang) => dec(Math.abs(n), lang, 1);
