"use client";

import { useParams } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/Button";
import { Icon } from "@/components/Icon";
import { Logo } from "@/components/Logo";
import { SegmentedControl } from "@/components/SegmentedControl";
import { useTitle } from "@/components/useTitle";
import { ReportDocument } from "@/features/insights/ReportDocument";
import { printReport } from "@/features/insights/useShare";
import { daysLeft, useReports } from "@/lib/reports/store";
import { useStore } from "@/lib/store";
import type { Lang } from "@/lib/types";

/**
 * Public report link (FR-D04) — opens without logging in and stops working after 7 days.
 * Demo note: reports live in this browser's storage until the API exists, so the link opens
 * in the same browser; the API version serves GET /share/:token to anyone.
 */
export default function SharedReportPage() {
  const { t, fmt } = useStore();
  const { token } = useParams<{ token: string }>();
  const r = useReports().byToken(token);
  const [view, setView] = useState<Lang>(r?.lang === "en" ? "en" : "ar");
  useTitle(r ? r.brand.name : t("share.title"));
  const valid = r?.share && daysLeft(r.share.expires) > 0;

  return (
    <div className="share-page">
      <header className="share-top no-print">
        <Logo href="/login" />
        {valid && r && (
          <div className="row">
            {r.lang === "both" && <SegmentedControl label={t("rep.lang")} value={view} onChange={setView} options={[{ value: "ar", label: t("rep.lang.ar") }, { value: "en", label: t("rep.lang.en") }]} />}
            <Button variant="primary" icon="download" onClick={() => printReport(r.brand.name)}>{t("rep.pdf")}</Button>
          </div>
        )}
      </header>
      <main className="share-main">
        {!valid || !r ? (
          <div className="card placeholder">
            <div className="big-icon tone-warning"><Icon name="clock" /></div>
            <h1 className="h2">{r ? t("share.expired") : t("share.missing")}</h1>
            <p className="body">{t("share.ask")}</p>
          </div>
        ) : r.lang === "both" ? (
          <>
            <div className={`rpt-lang ${view === "ar" ? "" : "screen-hidden"}`}><ReportDocument r={r} lang="ar" /></div>
            <div className={`rpt-lang ${view === "en" ? "" : "screen-hidden"}`}><ReportDocument r={r} lang="en" /></div>
          </>
        ) : (
          <ReportDocument r={r} lang={r.lang} />
        )}
        {valid && r?.share && <p className="caption muted text-center mt-4 no-print">{t("share.valid", { d: fmt.days(daysLeft(r.share.expires)) })}</p>}
      </main>
    </div>
  );
}
