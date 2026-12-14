/** Reads a design token from tokens.css at runtime, e.g. cssVar("--purple-500"). */
export function cssVar(name: string): string {
  if (typeof window === "undefined") return "";
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim().toUpperCase();
}
