"use client";

import { Button } from "@/components/Button";
import { Card } from "@/components/Card";
import { Chart, Legend } from "@/components/Chart";
import { KpiCard } from "@/components/KpiCard";
import { PlatformChip } from "@/components/PlatformChip";
import { useToast } from "@/components/Toast";
import { useTitle } from "@/components/useTitle";
import { NoData, RangePicker, useDayLabels, useRange } from "@/features/insights/shared";
import { change, ctr, getAnalytics, RANGE_DAYS } from "@/lib/analytics/data";
import { compact, dec, int, pct } from "@/lib/analytics/format";
import { todayKey } from "@/lib/content/time";
import { currentWs } from "@/lib/selectors";
import { useStore } from "@/lib/store";

/**
 * Screen 15 · Website analytics — Search Console (FR-C06, Module C, owner: Galiah).
 * Needs Search Console connected in Settings › Connected accounts (Module A).
 */
export default function AnalyticsPage() {
  const { s, t, fmt } = useStore();
  const toast = useToast();
  const ws = currentWs(s);
  const [range, setRange] = useRange();
  useTitle(t("web.title"));
  const conn = s.accounts[ws.id]?.gsc;
  const a = getAnalytics(s, ws.id, range);
  const web = a.web;
  const labels = useDayLabels(RANGE_DAYS[range]);

  const head = (
    <div className="page-head">
      <div>
        <h1 className="h1">{t("web.title")}</h1>
        <p className="body">
          {ws.name}
          {conn && <> · <span className="ltr">{conn.handle.replace(/^sc-domain:/, "")}</span> · {t("an.synced", { t: conn.lastSync ? fmt.rel(conn.lastSync) : "—" })}</>}
        </p>
      </div>
      {web && <RangePicker value={range} onChange={setRange} />}
    </div>
  );

  if (!web) {
    return (
      <>
        {head}
        <NoData title={t(conn ? "web.noData.t" : "web.empty.t")} body={t(conn ? "web.noData.b" : "web.empty.b")} />
      </>
    );
  }

  const queries = [...web.queries].sort((x, y) => y[1] - x[1]);
  const cur = ctr(web.clicks[0], web.impressions[0]);
  const prev = ctr(web.clicks[1], web.impressions[1]);

  /** GET /workspaces/:ws/analytics/web/queries.csv — built in the browser for the demo. */
  const exportCsv = () => {
    const rows = [["query", "clicks", "impressions", "ctr_percent", "avg_position"], ...queries.map((q) => [q[0], q[1], q[2], ctr(q[1], q[2]).toFixed(1), q[3]])];
    const csv = rows.map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(",")).join("\n");
    const url = URL.createObjectURL(new Blob(["﻿" + csv], { type: "text/csv;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = `tempo-search-queries-${ws.name.replace(/\W+/g, "-").toLowerCase()}-${range}-${todayKey()}.csv`;
    link.click();
    URL.revokeObjectURL(url);
    toast(t("web.exported"));
  };

  const series = [
    { name: t("metric.clicks"), values: web.series.clicks, color: "--search-console" },
    { name: t("web.impr10"), values: web.series.impressions.map((v) => Math.round(v / 10)), color: "--sky-200" },
  ];

  return (
    <>
      {head}
      <div className="mb-3"><PlatformChip p="gsc" /></div>
      <div className="kpi-grid mb-6">
        <KpiCard label={t("metric.clicks")} value={int(web.clicks[0], s.lang)} delta={change(web.clicks[0], web.clicks[1])} />
        <KpiCard label={t("metric.impressions")} value={compact(web.impressions[0], s.lang)} delta={change(web.impressions[0], web.impressions[1])} />
        <KpiCard label={t("metric.ctr")} value={pct(cur, s.lang)} delta={change(cur, prev)} />
      </div>

      <Card className="mb-6" title={t("web.chart")} action={<Legend series={series} />}>
        <Chart type="bar" label={t("web.chart")} labels={labels} series={series} format={(v) => compact(v, s.lang)} />
      </Card>

      <Card flush title={t("web.queries")} action={<Button icon="download" onClick={exportCsv}>{t("web.export")}</Button>}>
        <div className="table-wrap">
          <table className="table body">
            <thead className="caption">
              <tr>
                <th>{t("web.q")}</th>
                <th className="num">{t("metric.clicks")}</th>
                <th className="num">{t("metric.impressions")}</th>
                <th className="num">{t("metric.ctr")}</th>
                <th className="num">{t("metric.position")}</th>
              </tr>
            </thead>
            <tbody>
              {queries.map((q) => {
                const r = ctr(q[1], q[2]);
                return (
                  <tr key={q[0]}>
                    <td className="strong"><span className="ltr">{q[0]}</span></td>
                    <td className="num">{int(q[1], s.lang)}</td>
                    <td className="num">{int(q[2], s.lang)}</td>
                    <td className={`num ${r >= 10 ? "good" : r < 5 ? "weak" : ""}`}>{pct(r, s.lang)}</td>
                    <td className="num muted">{dec(q[3], s.lang)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <p className="caption muted card-note">{t("web.note")}</p>
      </Card>
    </>
  );
}
