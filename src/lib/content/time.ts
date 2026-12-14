/**
 * Saudi time helpers (NFR-09). Saudi Arabia is UTC+3 all year (no daylight saving),
 * so we store every time as UTC ISO and shift by 3 hours to show it.
 */
const AST_OFFSET_MS = 3 * 60 * 60 * 1000;
export const MAX_DAYS_AHEAD = 90; // FR-B05

export interface AstParts {
  year: number;
  month: number; // 0-11
  day: number;
  hour: number;
  minute: number;
  weekday: number; // 0 = Sunday
}

export function astParts(input: string | Date): AstParts {
  const d = new Date(new Date(input).getTime() + AST_OFFSET_MS);
  return {
    year: d.getUTCFullYear(),
    month: d.getUTCMonth(),
    day: d.getUTCDate(),
    hour: d.getUTCHours(),
    minute: d.getUTCMinutes(),
    weekday: d.getUTCDay(),
  };
}

/** Build a UTC ISO string from a Saudi date ("2026-11-20") and time ("20:30"). */
export function fromAst(date: string, time: string): string {
  const [y, m, d] = date.split("-").map(Number);
  const [hh, mm] = time.split(":").map(Number);
  return new Date(Date.UTC(y, m - 1, d, hh, mm) - AST_OFFSET_MS).toISOString();
}

/** "2026-11-20" for the Saudi calendar day of an instant. */
export function astDateKey(input: string | Date): string {
  const p = astParts(input);
  return `${p.year}-${pad(p.month + 1)}-${pad(p.day)}`;
}

export function astTime(input: string | Date): string {
  const p = astParts(input);
  return `${pad(p.hour)}:${pad(p.minute)}`;
}

export function pad(n: number): string {
  return String(n).padStart(2, "0");
}

export function todayKey(): string {
  return astDateKey(new Date());
}

/** Add days to a "YYYY-MM-DD" key. */
export function addDays(key: string, days: number): string {
  const [y, m, d] = key.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + days));
  return `${dt.getUTCFullYear()}-${pad(dt.getUTCMonth() + 1)}-${pad(dt.getUTCDate())}`;
}

export function keyToUtcDate(key: string): Date {
  const [y, m, d] = key.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d, 12));
}

function locale(lang: "ar" | "en", calendar: "gregory" | "islamic-umalqura" = "gregory") {
  return lang === "ar" ? `ar-SA-u-ca-${calendar}-nu-latn` : `en-GB-u-ca-${calendar}`;
}

/** e.g. "Thu 20 Nov, 20:30" in Saudi time. */
/** Dates follow the user's Hijri / Gregorian setting (NFR-09, Settings › Profile). */
export type Cal = "gregorian" | "hijri";
const calOf = (c?: Cal) => (c === "hijri" ? "islamic-umalqura" : "gregory");

export function formatDateTime(iso: string, lang: "ar" | "en", cal?: Cal): string {
  return new Intl.DateTimeFormat(locale(lang, calOf(cal)), {
    weekday: "short",
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
    hour12: lang === "en",
    timeZone: "Asia/Riyadh",
  }).format(new Date(iso));
}

export function formatTime(iso: string, lang: "ar" | "en"): string {
  return new Intl.DateTimeFormat(locale(lang), {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
    timeZone: "Asia/Riyadh",
  }).format(new Date(iso));
}

export function formatMonth(key: string, lang: "ar" | "en"): string {
  return new Intl.DateTimeFormat(locale(lang), { month: "long", year: "numeric", timeZone: "UTC" }).format(
    keyToUtcDate(key),
  );
}

/** Hijri month(s) covering a Gregorian range, e.g. "Jumada I – Jumada II 1448". */
export function formatHijriRange(fromKey: string, toKey: string, lang: "ar" | "en"): string {
  const f = new Intl.DateTimeFormat(locale(lang, "islamic-umalqura"), {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
  const a = f.format(keyToUtcDate(fromKey));
  const b = f.format(keyToUtcDate(toKey));
  return a === b ? a : `${a} – ${b}`;
}

export function formatDayLabel(key: string, lang: "ar" | "en", cal?: Cal): string {
  return new Intl.DateTimeFormat(locale(lang, calOf(cal)), { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" }).format(
    keyToUtcDate(key),
  );
}

export function weekdayNames(lang: "ar" | "en"): string[] {
  // Saudi week starts on Sunday. 2026-11-01 is a Sunday.
  return Array.from({ length: 7 }, (_, i) =>
    new Intl.DateTimeFormat(locale(lang), { weekday: "short", timeZone: "UTC" }).format(
      keyToUtcDate(addDays("2026-11-01", i)),
    ),
  );
}

/**
 * The three best slots of the coming week — UC-02 step 7 ("usually 8–10 PM").
 * Sources: Saudi peak days are Saturday–Thursday (NFR-03); persona Nora posts 8–10 PM;
 * user story "schedule … at 9 PM"; presentation slide 5 "Best time to post: Thu, 8:30 PM".
 */
export function bestSlots(): { date: string; time: string; iso: string }[] {
  const now = Date.now();
  const today = todayKey();
  const out: { date: string; time: string; iso: string }[] = [];
  for (let i = 0; i < 14 && out.length < 3; i++) {
    const key = addDays(today, i);
    const weekday = keyToUtcDate(key).getUTCDay();
    if (weekday === 5) continue; // Friday is outside the Saturday–Thursday peak (NFR-03)
    const time = weekday === 4 ? "20:30" : "21:00";
    const iso = fromAst(key, time);
    if (new Date(iso).getTime() > now + 15 * 60 * 1000) out.push({ date: key, time, iso });
  }
  return out;
}

export function relativeFromNow(iso: string, lang: "ar" | "en"): string {
  const diff = new Date(iso).getTime() - Date.now();
  const rtf = new Intl.RelativeTimeFormat(lang === "ar" ? "ar-SA-u-nu-latn" : "en", { numeric: "auto" });
  const mins = Math.round(diff / 60000);
  if (Math.abs(mins) < 60) return rtf.format(mins, "minute");
  const hours = Math.round(mins / 60);
  if (Math.abs(hours) < 24) return rtf.format(hours, "hour");
  return rtf.format(Math.round(hours / 24), "day");
}
