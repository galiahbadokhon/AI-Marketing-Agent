"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Alert } from "@/components/Alert";
import { Button } from "@/components/Button";
import { Card } from "@/components/Card";
import { SegmentedControl } from "@/components/SegmentedControl";
import { useToast } from "@/components/Toast";
import { useTitle } from "@/components/useTitle";
import { WorkspaceLogo } from "@/components/Avatar";
import { RangePicker, useRange } from "@/features/insights/shared";
import { ReportsTabs } from "@/features/insights/ReportsTabs";
import { analyticsPlatforms } from "@/lib/analytics/data";
import { useContent } from "@/lib/content/store";
import { SECTIONS, useReports, type ReportLang, type SectionKey } from "@/lib/reports/store";
import { currentWs, me } from "@/lib/selectors";
import { useStore } from "@/lib/store";

/**
 * Screen 17 · Generate report — UC-04 (Module D, owner: Galiah).
 * Period, language (FR-D02: Arabic, English or both), sections (FR-D01) and client branding
 * from the workspace's logo and colours (FR-D03). Viewers can read reports but not create them (FR-A04).
 */
export default function GenerateReportPage() {
  const { s, t, actions } = useStore();
  const c = useContent();
  const reports = useReports();
  const router = useRouter();
  const toast = useToast();
  const ws = currentWs(s);
  useTitle(t("rep.generate"));

  const [range, setRange] = useRange();
  const [lang, setLang] = useState<ReportLang>(ws.lang);
  const hasWeb = !!s.accounts[ws.id]?.gsc;
  const [sections, setSections] = useState<Record<SectionKey, boolean>>({ summary: true, platforms: true, top: true, web: hasWeb, recs: true });
  const [branding, setBranding] = useState(true);
  const [busy, setBusy] = useState(false);
  const viewer = me(s).role === "viewer";
  const nothing = analyticsPlatforms(s, ws.id).length === 0;
  const noSection = !SECTIONS.some((k) => sections[k] && (k !== "web" || hasWeb));

  const generate = () => {
    setBusy(true);
    // the API answers in a few seconds; the demo waits a moment so the button state is visible
    setTimeout(() => {
      const r = reports.generate(ws.id, { range, lang, sections: { ...sections, web: sections.web && hasWeb }, branding }, c.posts);
      actions.pushNotif("n.report", { ws: ws.id, r: r.id }, "success", "file");
      toast(t("rep.done"));
      router.push(`/reports/${r.id}`);
    }, 900);
  };

  return (
    <>
      <div className="page-head">
        <div>
          <h1 className="h1">{t("nav.reports")}</h1>
          <p className="body">{t("rep.sub")}</p>
        </div>
      </div>
      <ReportsTabs />

      <div className="form-narrow">
        {viewer && <Alert tone="warning" icon="lock" className="mb-4">{t("rep.viewer")}</Alert>}
        {nothing && (
          <Alert tone="info" icon="link" className="mb-4" actions={<Button href="/settings/accounts">{t("dash.empty.cta")}</Button>}>
            {t("rep.noData", { ws: ws.name })}
          </Alert>
        )}

        <Card title={t("rep.generate")} sub={ws.name}
          footer={<Button variant="primary" icon="file" loading={busy} disabled={busy || viewer || nothing || noSection} onClick={generate}>{busy ? t("rep.busy") : t("rep.generate")}</Button>}>
          <div className="stack-6">
            <div className="stack-2">
              <span className="label ink">{t("rep.period")}</span>
              <div><RangePicker value={range} onChange={setRange} /></div>
            </div>

            <div className="stack-2">
              <span className="label ink">{t("rep.lang")}</span>
              <div>
                <SegmentedControl label={t("rep.lang")} value={lang} onChange={setLang}
                  options={(["ar", "en", "both"] as const).map((l) => ({ value: l, label: t(`rep.lang.${l}`) }))} />
              </div>
              <span className="caption muted">{t("rep.langHint", { ws: ws.name, l: t(`rep.lang.${ws.lang}`) })}</span>
            </div>

            <fieldset className="stack-2 plain">
              <legend className="label ink mb-2">{t("rep.sections")}</legend>
              {SECTIONS.map((k) => {
                const off = k === "web" && !hasWeb;
                return (
                  <label key={k} className={`check ${off ? "is-off" : ""}`}>
                    <input type="checkbox" checked={sections[k] && !off} disabled={off} onChange={(e) => setSections({ ...sections, [k]: e.target.checked })} />
                    <span>
                      <span className="body ink">{t(`rep.sec.${k}`)}</span>
                      {off && <span className="caption muted d-block">{t("rep.sec.webOff")}</span>}
                    </span>
                  </label>
                );
              })}
              {noSection && <span className="caption field-error">{t("rep.pickOne")}</span>}
            </fieldset>

            <div className="switch-row">
              <WorkspaceLogo ws={ws} />
              <div className="grow">
                <span className="label ink d-block">{t("rep.brand")}</span>
                <span className="caption muted">{t("rep.brandHint", { ws: ws.name })}</span>
              </div>
              <button type="button" role="switch" aria-checked={branding} aria-label={t("rep.brand")} className="switch" onClick={() => setBranding(!branding)} />
            </div>
          </div>
        </Card>
      </div>
    </>
  );
}
