"use client";

import { Alert } from "@/components/Alert";
import { Badge } from "@/components/Badge";
import { Button } from "@/components/Button";
import { Card } from "@/components/Card";
import { Chart, Legend } from "@/components/Chart";
import { Growth, KpiCard } from "@/components/KpiCard";
import { PlatformChip } from "@/components/PlatformChip";
import { useTitle } from "@/components/useTitle";
import { NoData, RangePicker, useDayLabels, useRange } from "@/features/insights/shared";
import { ALERT_DROP_PCT, analyticsPlatforms, change, drops, getAnalytics, lastSync, RANGE_DAYS, type SocialPlatform } from "@/lib/analytics/data";
import { absPct, compact } from "@/lib/analytics/format";
import { topPosts, type TopPost } from "@/lib/analytics/topPosts";
import { useContent } from "@/lib/content/store";
import { metricValue } from "@/lib/reports/insights";
import { currentWs } from "@/lib/selectors";
import { useStore } from "@/lib/store";

/**
 * Screen 14 · Dashboard — UC-03 (Module C, owner: Galiah).
 * KPIs per connected platform (FR-C01), change vs. the previous period, the 20% drop alert
 * (FR-C05), reach over time and the top post of the period — taken from Module B's published posts.
 */
const COLOR: Record<SocialPlatform, string> = { instagram: "--instagram", x: "--x-black" };

export default function DashboardPage() {
  const { s, t, fmt } = useStore();
  const c = useContent();
  const ws = currentWs(s);
  const [range, setRange] = useRange();
  useTitle(t("nav.dashboard"));

  const a = getAnalytics(s, ws.id, range);
  const alerts = drops(a);
  const days = RANGE_DAYS[range];
  const labels = useDayLabels(days);
  const synced = lastSync(s, ws.id, analyticsPlatforms(s, ws.id));
  const posts = topPosts(c.posts, Date.now() - days * 864e5, Date.now(), 50);
  const bestPer = a.social.map((sp) => ({ p: sp.p, post: posts.find((x) => x.platforms.includes(sp.p)) }));

  const head = (
    <div className="page-head">
      <div>
        <h1 className="h1">{t("dash.title")}</h1>
        <p className="body">{ws.name}{synced ? ` · ${t("an.synced", { t: fmt.rel(synced) })}` : ""}</p>
      </div>
      {a.social.length > 0 && <RangePicker value={range} onChange={setRange} />}
    </div>
  );

  if (a.social.length === 0) {
    return (
      <>
        {head}
        <NoData title={t("dash.empty.t")} body={t("dash.empty.b")} extra={a.web ? <Button href="/analytics" icon="chart">{t("dash.openWeb")}</Button> : undefined} />
      </>
    );
  }

  return (
    <>
      {head}

      {alerts.map((d) => (
        <Alert key={d.p + d.key} tone="danger" icon="alert" className="mb-4"
          title={t("dash.alert.t", { m: t(`metric.${d.key}`), p: t(`pf.${d.p}`), pct: absPct(d.pct, s.lang), th: ALERT_DROP_PCT })}
          actions={<><Button href="/posts">{t("dash.alert.posts")}</Button><Button variant="ghost" href="/reports" icon="file">{t("dash.alert.report")}</Button></>}>
          {t("dash.alert.b", { from: metricValue(d.key, d.prev, s.lang), to: metricValue(d.key, d.cur, s.lang) })}
        </Alert>
      ))}

      {a.social.map((sp) => (
        <section key={sp.p} className="mb-6" aria-label={t(`pf.${sp.p}`)}>
          <div className="mb-3"><PlatformChip p={sp.p} /></div>
          <div className="kpi-grid">
            {sp.metrics.map((m) => {
              const d = change(m.cur, m.prev);
              return <KpiCard key={m.key} label={t(`metric.${m.key}`)} value={metricValue(m.key, m.cur, s.lang)} delta={d} alert={d <= -ALERT_DROP_PCT} />;
            })}
          </div>
        </section>
      ))}

      <Card className="mb-6" title={t("dash.chart", { n: days })} action={<Legend series={a.social.map((sp) => ({ name: `${t(`pf.${sp.p}`)} · ${t(`metric.${sp.metrics[0].key}`)}`, color: COLOR[sp.p] }))} />}>
        <Chart type="line" label={t("dash.chart", { n: days })} labels={labels} format={(v) => compact(v, s.lang)}
          series={a.social.map((sp) => ({ name: t(`pf.${sp.p}`), values: sp.series, color: COLOR[sp.p] }))} />
      </Card>

      <div className="row-between mb-3">
        <h2 className="h2">{t("dash.top")}</h2>
        <Button variant="ghost" href="/posts" icon="list">{t("dash.allPosts")}</Button>
      </div>
      <div className="grid-2 mb-6">
        {bestPer.map(({ p, post }) => (post ? <TopPostCard key={p} p={p} post={post} /> : (
          <Card key={p}>
            <div className="row mb-3"><PlatformChip p={p} /></div>
            <p className="body muted">{t("dash.noPosts")}</p>
            <div className="mt-4"><Button href="/studio" icon="sparkles">{t("dash.create")}</Button></div>
          </Card>
        )))}
      </div>

      {a.web && (
        <Card>
          <div className="row-between">
            <div className="row">
              <PlatformChip p="gsc" />
              <span className="body muted">{t("metric.clicks")}: <strong className="ink">{compact(a.web.clicks[0], s.lang)}</strong></span>
              <Growth delta={change(a.web.clicks[0], a.web.clicks[1])} />
            </div>
            <Button href="/analytics" icon="chart">{t("dash.openWeb")}</Button>
          </div>
        </Card>
      )}
    </>
  );
}

function TopPostCard({ p, post }: { p: SocialPlatform; post: TopPost }) {
  const { t, s } = useStore();
  return (
    <Card>
      <div className="row-between mb-3">
        <PlatformChip p={p} />
        <Badge tone={post.score >= 80 ? "success" : "info"}>{t("dash.score", { n: post.score })}</Badge>
      </div>
      <p className="body quote" dir="auto">{post.caption}</p>
      <dl className="stat-row mt-4">
        <div><dt className="caption muted">{t("metric.reach")}</dt><dd className="label ink">{compact(post.reach, s.lang)}</dd></div>
        <div><dt className="caption muted">{t("metric.er")}</dt><dd className="label ink">{post.er}%</dd></div>
        <div><dt className="caption muted">{t("metric.engagement")}</dt><dd className="label ink">{compact(post.engagement, s.lang)}</dd></div>
      </dl>
      <div className="mt-4"><Button variant="ghost" href={`/posts?q=${encodeURIComponent(Array.from(post.caption).slice(0, 20).join(""))}`} icon="eye">{t("dash.openPost")}</Button></div>
    </Card>
  );
}
