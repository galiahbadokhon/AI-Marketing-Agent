"use client";

import Link from "next/link";
import { Badge } from "@/components/Badge";
import { Button } from "@/components/Button";
import { Card } from "@/components/Card";
import { Icon } from "@/components/Icon";
import { useTitle } from "@/components/useTitle";
import { ReportsTabs } from "@/features/insights/ReportsTabs";
import { usePeriod } from "@/features/insights/shared";
import { useShareReport } from "@/features/insights/useShare";
import { daysLeft, useReports } from "@/lib/reports/store";
import { currentWs } from "@/lib/selectors";
import { useStore } from "@/lib/store";

/** Screen 19 · Reports history — every report of the current client workspace (Module D, owner: Galiah). */
export default function ReportsHistoryPage() {
  const { s, t, fmt } = useStore();
  const { all } = useReports();
  const share = useShareReport();
  const period = usePeriod();
  const ws = currentWs(s);
  useTitle(t("rep.history"));
  const list = all.filter((r) => r.ws === ws.id).sort((a, b) => b.createdAt - a.createdAt);

  return (
    <>
      <div className="page-head">
        <div>
          <h1 className="h1">{t("nav.reports")}</h1>
          <p className="body">{t("rep.historySub", { ws: ws.name })}</p>
        </div>
        <Button variant="primary" icon="plus" href="/reports">{t("rep.new")}</Button>
      </div>
      <ReportsTabs />

      {list.length === 0 ? (
        <Card className="placeholder">
          <div className="big-icon tone-info"><Icon name="file" /></div>
          <h2 className="h2">{t("rep.empty.t")}</h2>
          <p className="body">{t("rep.empty.b", { ws: ws.name })}</p>
          <div className="mt-6"><Button variant="primary" icon="plus" href="/reports">{t("rep.new")}</Button></div>
        </Card>
      ) : (
        <Card flush>
          <div className="table-wrap">
            <table className="table body">
              <thead className="caption">
                <tr><th>{t("rep.col.report")}</th><th>{t("rep.lang")}</th><th>{t("rep.col.created")}</th><th>{t("rep.col.share")}</th><th className="actions">{t("rep.col.actions")}</th></tr>
              </thead>
              <tbody>
                {list.map((r) => {
                  const left = r.share ? daysLeft(r.share.expires) : 0;
                  return (
                    <tr key={r.id}>
                      <td>
                        <Link href={`/reports/${r.id}`} className="strong">{t(`range.${r.range}`)}</Link>
                        <span className="caption muted d-block">{period(r.from, r.to)}</span>
                      </td>
                      <td><Badge>{t(`rep.langShort.${r.lang}`)}</Badge></td>
                      <td className="muted nowrap">{fmt.date(r.createdAt)}<span className="caption d-block">{fmt.rel(r.createdAt)}</span></td>
                      <td>
                        {!r.share ? <Badge>{t("rep.notShared")}</Badge>
                          : left > 0 ? <Badge tone="success" dot>{t("rep.daysLeft", { d: fmt.days(left) })}</Badge>
                          : <Badge tone="danger" dot>{t("rep.expired")}</Badge>}
                      </td>
                      <td className="actions">
                        <div className="row row-end">
                          <Button variant="ghost" icon="eye" href={`/reports/${r.id}`}>{t("rep.open")}</Button>
                          <Button icon="download" href={`/reports/${r.id}?print=1`}>{t("rep.pdfShort")}</Button>
                          <Button icon="link" onClick={() => share(r.id)}>{r.share && left > 0 ? t("rep.copy") : r.share ? t("rep.newLink") : t("rep.shareShort")}</Button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </>
  );
}
