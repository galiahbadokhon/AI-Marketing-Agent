"use client";

import Link from "next/link";
import { useParams, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { Badge } from "@/components/Badge";
import { Button } from "@/components/Button";
import { Card } from "@/components/Card";
import { Icon } from "@/components/Icon";
import { SegmentedControl } from "@/components/SegmentedControl";
import { useTitle } from "@/components/useTitle";
import { ReportDocument } from "@/features/insights/ReportDocument";
import { usePeriod } from "@/features/insights/shared";
import { printReport, useShareReport } from "@/features/insights/useShare";
import { daysLeft, useReports } from "@/lib/reports/store";
import { useStore } from "@/lib/store";
import type { Lang } from "@/lib/types";

/** Screen 18 · Report preview — UC-04 (Module D, owner: Galiah). Download PDF and a 7-day share link (FR-D04). */
export default function Page() {
  return (
    <Suspense fallback={null}>
      <Preview />
    </Suspense>
  );
}

function Preview() {
  const { t, fmt } = useStore();
  const { id } = useParams<{ id: string }>();
  const params = useSearchParams();
  const reports = useReports();
  const share = useShareReport();
  const period = usePeriod();
  const r = reports.get(id);
  const [view, setView] = useState<Lang>(r?.lang === "en" ? "en" : "ar");
  useTitle(t("rep.preview"));

  const title = r ? `${r.brand.name} — ${t("rpt.titleShort")} ${r.from} → ${r.to}` : "";
  // History › PDF opens this page with ?print=1
  useEffect(() => {
    if (r && params.get("print") === "1") setTimeout(() => printReport(title), 300);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (!r) {
    return (
      <Card className="placeholder">
        <div className="big-icon tone-warning"><Icon name="file" /></div>
        <h2 className="h2">{t("rep.notFound")}</h2>
        <div className="mt-6"><Button href="/reports/history" icon="chevLeft" iconDir>{t("rep.history")}</Button></div>
      </Card>
    );
  }

  const left = r.share ? daysLeft(r.share.expires) : 0;
  return (
    <>
      <div className="page-head no-print">
        <div>
          <div className="crumb caption"><Link href="/reports/history">{t("rep.history")}</Link> <Icon name="chevRight" className="icon-dir" small /> {t("rep.preview")}</div>
          <h1 className="h1">{t("rep.preview")}</h1>
          <p className="body">{r.brand.name} · {period(r.from, r.to)} · {t(`rep.lang.${r.lang}`)}</p>
        </div>
        <div className="row">
          {r.share && left > 0 && <Badge tone="success" icon="link">{t("rep.daysLeft", { d: fmt.days(left) })}</Badge>}
          <Button icon="link" onClick={() => share(r.id)}>{r.share && left > 0 ? t("rep.copyAgain") : t("rep.share")}</Button>
          <Button variant="primary" icon="download" onClick={() => printReport(title)}>{t("rep.pdf")}</Button>
        </div>
      </div>

      {r.lang === "both" && (
        <div className="mb-4 no-print">
          <SegmentedControl label={t("rep.lang")} value={view} onChange={setView} options={[{ value: "ar", label: t("rep.lang.ar") }, { value: "en", label: t("rep.lang.en") }]} />
        </div>
      )}

      {r.lang === "both" ? (
        <>
          <div className={`rpt-lang ${view === "ar" ? "" : "screen-hidden"}`}><ReportDocument r={r} lang="ar" /></div>
          <div className={`rpt-lang ${view === "en" ? "" : "screen-hidden"}`}><ReportDocument r={r} lang="en" /></div>
        </>
      ) : (
        <ReportDocument r={r} lang={r.lang} />
      )}
    </>
  );
}
