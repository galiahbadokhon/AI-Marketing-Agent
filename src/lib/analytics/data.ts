/**
 * Module C (UC-03) data layer — Unified Analytics. Owner: Galiah.
 *
 * Reads the per-workspace numbers from src/mock/data.json ("analytics") until the NestJS API
 * exists. Each function names the endpoint it will call. Only platforms that are connected in
 * Settings › Connected accounts (Module A, FR-A02) are returned, so revoking an account there
 * removes it from the Dashboard, Analytics and new Reports.
 */
import data from "@/mock/data.json";
import type { Platform, State } from "../types";

export type Range = "7d" | "30d";
export const RANGES: Range[] = ["7d", "30d"];
export const RANGE_DAYS: Record<Range, number> = { "7d": 7, "30d": 30 };

/** Social platforms with analytics. Snapchat has no public insights API, so it is publish-only. */
export type SocialPlatform = "instagram" | "x";
export type MetricKey = "reach" | "impressions" | "er" | "followers";
/** Metrics shown per platform, in this order (Dashboard cards, report table). */
export const METRICS: Record<SocialPlatform, MetricKey[]> = {
  instagram: ["reach", "er", "followers"],
  x: ["impressions", "er", "followers"],
};
/** Rates are shown with %, counts are shown compact (1.24M). */
export const RATE: Record<MetricKey | "ctr", boolean> = { reach: false, impressions: false, er: true, followers: false, ctr: true };

/** [this period, previous period] */
export type Pair = [number, number];

export interface SocialStats {
  p: SocialPlatform;
  metrics: { key: MetricKey; cur: number; prev: number }[];
  /** one value per day, oldest first, ending today */
  series: number[];
}

/** [query, clicks, impressions, average position] */
export type Query = [string, number, number, number];

export interface WebStats {
  clicks: Pair;
  impressions: Pair;
  series: { clicks: number[]; impressions: number[] };
  queries: Query[];
}

export interface Analytics {
  social: SocialStats[];
  web: WebStats | null;
}

interface RawSocial { series: number[]; [k: string]: number[] }
type RawRange = { instagram?: RawSocial; x?: RawSocial; gsc?: Omit<WebStats, "queries"> & { queries: (string | number)[][] } };

const RAW = data.analytics.workspaces as unknown as Record<string, Record<Range, RawRange>>;

/** FR-C05: alert when a metric drops by more than this many percent. */
export const ALERT_DROP_PCT = data.analytics.alertDropPct;

/** GET /workspaces/:ws/analytics?range=7d — only connected platforms. */
export function getAnalytics(s: State, wsId: string, range: Range): Analytics {
  const raw = RAW[wsId]?.[range];
  const conn = s.accounts[wsId] ?? {};
  const social: SocialStats[] = [];
  (Object.keys(METRICS) as SocialPlatform[]).forEach((p) => {
    const r = raw?.[p];
    if (!r || !conn[p]) return;
    social.push({ p, series: r.series, metrics: METRICS[p].map((key) => ({ key, cur: r[key][0], prev: r[key][1] })) });
  });
  const g = raw?.gsc;
  const web: WebStats | null =
    g && conn.gsc ? { clicks: g.clicks, impressions: g.impressions, series: g.series, queries: g.queries.map((q) => [String(q[0]), Number(q[1]), Number(q[2]), Number(q[3])] as Query) } : null;
  return { social, web };
}

/** Platforms that can have analytics and are connected (used for empty states). */
export const analyticsPlatforms = (s: State, wsId: string): Platform[] =>
  (["instagram", "x", "gsc"] as Platform[]).filter((p) => s.accounts[wsId]?.[p]);

/** Change in percent, relative to the previous period. */
export const change = (cur: number, prev: number) => (prev ? ((cur - prev) / prev) * 100 : 0);
export const ctr = (clicks: number, impressions: number) => (impressions ? (clicks / impressions) * 100 : 0);

export interface Drop { p: SocialPlatform; key: MetricKey; cur: number; prev: number; pct: number }
/** FR-C05: every metric that fell by more than the alert threshold. */
export function drops(a: Pick<Analytics, "social">, threshold = ALERT_DROP_PCT): Drop[] {
  return a.social.flatMap((s) => s.metrics.map((m) => ({ p: s.p, key: m.key, cur: m.cur, prev: m.prev, pct: change(m.cur, m.prev) }))).filter((d) => d.pct <= -threshold);
}

/** When a platform last synced (Module A keeps lastSync per connection). */
export function lastSync(s: State, wsId: string, platforms: Platform[]): number | null {
  const times = platforms.map((p) => s.accounts[wsId]?.[p]?.lastSync ?? 0).filter(Boolean);
  return times.length ? Math.max(...times) : null;
}

/** Day keys (Saudi calendar days) for a series that ends today. */
export function seriesDays(n: number, endKey: string, addDays: (k: string, d: number) => string): string[] {
  return Array.from({ length: n }, (_, i) => addDays(endKey, i - n + 1));
}
