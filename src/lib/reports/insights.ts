/**
 * Executive summary and recommendations for a report (FR-D01), written in the report's own
 * language (FR-D02). Rule-based stand-in for the AI writer: the real API sends the same
 * snapshot to the AI gateway (report §13). Every sentence only uses numbers in the snapshot.
 */
import { change, ctr, RATE, type MetricKey } from "../analytics/data";
import { absPct, compact, pct } from "../analytics/format";
import { translate } from "../i18n";
import type { Lang } from "../types";
import type { ReportSnapshot } from "./store";

export const metricValue = (key: MetricKey | "ctr", v: number, lang: Lang) => (RATE[key] ? pct(v, lang, 2) : compact(v, lang));

/** first characters of a caption, isolated so Arabic inside English (or the reverse) keeps its direction */
const short = (c: string, n = 60) => "\u2068" + (Array.from(c).length > n ? Array.from(c).slice(0, n).join("") + "…" : c) + "\u2069";

export interface Reco { title: string; text: string }

export function buildInsights(snap: ReportSnapshot, brand: string, lang: Lang, withWeb: boolean) {
  const t = (k: string, v?: Record<string, string | number>) => translate(lang, k, v);
  const pf = (p: string) => t(`pf.${p}`);
  const m = (k: string) => t(`metric.${k}`);
  /** inside an English sentence: "grew reach", but keep "CTR" */
  const mIn = (k: string) => (lang === "en" && k !== "ctr" ? m(k).toLowerCase() : m(k));

  const all = snap.social.flatMap((s) => s.metrics.map((x) => ({ p: s.p, ...x, pct: change(x.cur, x.prev) })));
  const best = [...all].sort((a, b) => b.pct - a.pct)[0];
  const dropped = all.filter((x) => x.pct <= -snap.threshold).sort((a, b) => a.pct - b.pct);
  const top = snap.posts[0];

  const summary: string[] = [];
  if (best && best.pct > 0) summary.push(t("ins.grew", { ws: brand, m: mIn(best.key), p: pf(best.p), pct: absPct(best.pct, lang) }));
  if (dropped.length) dropped.forEach((d) => summary.push(t("ins.dropped", { m: m(d.key), p: pf(d.p), pct: absPct(d.pct, lang) })));
  else if (all.length) summary.push(t("ins.steady", { th: snap.threshold }));
  if (withWeb && snap.web) {
    const c = change(snap.web.clicks[0], snap.web.clicks[1]);
    summary.push(t(c >= 0 ? "ins.webUp" : "ins.webDown", { pct: absPct(c, lang), n: compact(snap.web.clicks[0], lang) }));
  }
  if (top) summary.push(t("ins.top", { p: top.platforms.map(pf).join(" + "), score: top.score, reach: compact(top.reach, lang) }));
  if (!summary.length) summary.push(t("ins.noData"));

  const recs: Reco[] = [];
  dropped.forEach((d) =>
    recs.push({
      title: t("rec.drop.t", { m: mIn(d.key), p: pf(d.p) }),
      text: t("rec.drop.b", { m: m(d.key), p: pf(d.p), from: metricValue(d.key, d.prev, lang), to: metricValue(d.key, d.cur, lang), pct: absPct(d.pct, lang) }),
    }),
  );
  if (top) recs.push({ title: t("rec.top.t", { p: top.platforms.map(pf).join(" + ") }), text: t("rec.top.b", { c: short(top.caption), score: top.score }) });
  if (withWeb && snap.web) {
    // the search with the most impressions but a click-through rate under 5%
    const q = [...snap.web.queries].filter((x) => ctr(x[1], x[2]) < 5).sort((a, b) => b[2] - a[2])[0];
    if (q) recs.push({ title: t("rec.seo.t"), text: t("rec.seo.b", { q: `\u2068${q[0]}\u2069`, impr: compact(q[2], lang), ctr: pct(ctr(q[1], q[2]), lang), pos: q[3] }) });
  }
  if (!recs.length) recs.push({ title: t("rec.steady.t"), text: t("rec.steady.b") });

  return { summary: summary.join(" "), recs };
}
