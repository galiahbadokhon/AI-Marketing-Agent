import { VAT } from "./constants";
import type { Calendar, Lang } from "./types";

/** Saudi conventions by default: AST time zone, SAR, Hijri/Gregorian toggle (NFR-09). */
export function makeFmt(lang: Lang, calendar: Calendar) {
  const cal = calendar === "hijri" ? "islamic-umalqura" : "gregory";
  const locale = lang === "ar" ? `ar-SA-u-ca-${cal}-nu-latn` : `en-GB-u-ca-${cal}`;

  const date = (ts: number, opts?: Intl.DateTimeFormatOptions) => {
    try {
      return new Intl.DateTimeFormat(locale, { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Riyadh", ...opts }).format(new Date(ts));
    } catch {
      return new Date(ts).toLocaleDateString();
    }
  };

  const rel = (ts: number) => {
    const diff = (ts - Date.now()) / 1000;
    const abs = Math.abs(diff);
    const rtf = new Intl.RelativeTimeFormat(lang === "ar" ? "ar-u-nu-latn" : "en", { numeric: "auto" });
    if (abs < 60) return rtf.format(Math.round(diff), "second");
    if (abs < 3600) return rtf.format(Math.round(diff / 60), "minute");
    if (abs < 86400) return rtf.format(Math.round(diff / 3600), "hour");
    if (abs < 86400 * 30) return rtf.format(Math.round(diff / 86400), "day");
    return date(ts);
  };

  const money = (a: number) => {
    const n = Number.isInteger(a) ? String(a) : a.toFixed(2);
    return lang === "ar" ? `${n} ر.س` : `SAR ${n}`;
  };

  /** "in N days" with correct Arabic number agreement. */
  const days = (n: number) => {
    if (lang !== "ar") return n === 1 ? "1 day" : `${n} days`;
    if (n === 1) return "يوم واحد";
    if (n === 2) return "يومين";
    if (n <= 10) return `${n} أيام`;
    return `${n} يومًا`;
  };

  return { date, rel, money, days };
}
export type Fmt = ReturnType<typeof makeFmt>;

export const withVat = (a: number) => Math.round(a * (1 + VAT) * 100) / 100;
export const vatOf = (a: number) => Math.round(a * VAT * 100) / 100;

export const isEmail = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim());
export const pwChecks = (p: string) => ({ len: p.length >= 8, upper: /[A-Z]/.test(p), num: /\d/.test(p), sym: /[^A-Za-z0-9]/.test(p) });
export const pwScore = (p: string) => Object.values(pwChecks(p)).filter(Boolean).length;
export const pwValid = (p: string) => pwScore(p) === 4;
export const isHex = (v: string) => /^#[0-9A-Fa-f]{6}$/.test(v);

export function initials(name: string, email?: string) {
  const src = name.trim();
  if (src) return src.split(/\s+/).slice(0, 2).map((w) => w.replace(/^(Al-|al-|ال)/, "").charAt(0)).join("").toUpperCase();
  return (email || "?").charAt(0).toUpperCase();
}

export const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "").slice(0, 18) || "brand";

export function genRecoveryCodes(count = 8) {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const part = () => Array.from({ length: 4 }, () => chars[Math.floor(Math.random() * chars.length)]).join("");
  return Array.from({ length: count }, () => `${part()}-${part()}`);
}
