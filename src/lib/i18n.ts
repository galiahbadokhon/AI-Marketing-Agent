/**
 * UI text lives in src/locales/ar.json and src/locales/en.json (Design System §03, NFR-07).
 * Components never contain UI text — they call t("key") from useStore().
 */
import ar from "@/locales/ar.json";
import en from "@/locales/en.json";
import type { Lang } from "./types";

const LOCALES: Record<Lang, Record<string, string>> = { ar, en };

export function translate(lang: Lang, key: string, vars?: Record<string, string | number>) {
  let out = LOCALES[lang][key] ?? LOCALES.en[key] ?? key;
  if (vars) for (const k of Object.keys(vars)) out = out.split(`{${k}}`).join(String(vars[k]));
  return out;
}
