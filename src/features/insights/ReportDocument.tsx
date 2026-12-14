"use client";

import { LogoMark } from "@/components/Logo";
import { PlatformChip } from "@/components/PlatformChip";
import { change, ctr } from "@/lib/analytics/data";
import { absPct, compact, dec, int, pct } from "@/lib/analytics/format";
import { keyToUtcDate } from "@/lib/content/time";
import { initials, makeFmt } from "@/lib/format";
import { translate } from "@/lib/i18n";
import { buildInsights, metricValue } from "@/lib/reports/insights";
import type { Report } from "@/lib/reports/store";
import { useStore } from "@/lib/store";
import type { Lang } from "@/lib/types";

/**
 * Screen 18 · the report itself (Module D, owner: Galiah). Written in the report's language,
 * not the interface language (FR-D02), with the client's logo and colours when branding is on
 * (FR-D03). Used by Report preview, the PDF (print) and the public share link (FR-D04).
 */
export function ReportDocument({ r, lang }: { r: Report; lang: Lang }) {
  const { s } = useStore();
  const t = (k: string, v?: Record<string, string | number>) => translate(lang, k, v);
  const fmt = makeFmt(lang, s.user.calendar);
  const sec = r.sections;
  const withWeb = sec.web && !!r.snap.web;
  const { summary, recs } = buildInsights(r.snap, r.brand.name, lang, withWeb);
  const period = `${fmt.date(keyToUtcDate(r.from).getTime())} – ${fmt.date(keyToUtcDate(r.to).getTime())}`;

  const glance = [
    ...r.snap.social.map((sp) => ({ k: `${sp.p}-${sp.metrics[0].key}`, v: metricValue(sp.metrics[0].key, sp.metrics[0].cur, lang), l: `${t(`pf.${sp.p}`)} · ${t(`metric.${sp.metrics[0].key}`)}` })),
    ...r.snap.social.filter((sp) => sp.p === "instagram").map((sp) => ({ k: "ig-er", v: metricValue("er", sp.metrics[1].cur, lang), l: `${t(`pf.${sp.p}`)} · ${t("metric.er")}` })),
    ...(withWeb && r.snap.web ? [{ k: "web", v: compact(r.snap.web.clicks[0], lang), l: t("rpt.webClicks") }] : []),
  ].slice(0, 4);

  const Delta = ({ d }: { d: number }) => <span className={`growth caption ${d >= 0 ? "up" : "down"}`}>{d >= 0 ? "↑" : "↓"} {absPct(d, lang)}%</span>;

  return (
    <article className="rpt-doc card" dir={lang === "ar" ? "rtl" : "ltr"} lang={lang}>
      <header className="rpt-head" style={r.branding && r.brand.c1 ? { borderBottomColor: r.brand.c1 } : undefined}>
        <div className="row">
          {r.branding ? (
            <span className="ws-logo lg" style={{ background: r.brand.c1 || undefined, color: r.brand.c2 || undefined }}>
              {r.brand.logo ? <img src={r.brand.logo} alt="" /> : initials(r.brand.name)}
            </span>
          ) : <span className="logo rpt-logo"><LogoMark /></span>}
          <div>
            <h2 className="h1" dir="auto">{r.branding ? r.brand.name : "Tempo"}</h2>
            <p className="caption rpt-sub">{r.branding ? t("rpt.title", { period }) : `${r.brand.name} · ${t("rpt.title", { period })}`}</p>
          </div>
        </div>
        <div className="rpt-meta caption">
          <span>{t("rpt.by")}</span>
          <span>{fmt.date(r.createdAt)}</span>
        </div>
      </header>

      <div className="rpt-body">
        {sec.summary && (
          <section className="exec">
            <h3 className="h2">{t("rpt.summary")}</h3>
            <p className="body-lg">{summary}</p>
          </section>
        )}

        {sec.summary && glance.length > 0 && (
          <section>
            <h3 className="h2">{t("rpt.glance")}</h3>
            <div className="glance">
              {glance.map((g) => <div key={g.k}><span className="h2 ltr-num">{g.v}</span><span className="caption muted">{g.l}</span></div>)}
            </div>
          </section>
        )}

        {sec.platforms && r.snap.social.length > 0 && (
          <section>
            <h3 className="h2">{t("rep.sec.platforms")}</h3>
            <div className="table-wrap rpt-table">
              <table className="table body">
                <thead className="caption"><tr><th>{t("rpt.platform")}</th><th>{t("rpt.metric")}</th><th className="num">{t("rpt.this")}</th><th className="num">{t("rpt.prev")}</th><th className="num">{t("rpt.change")}</th></tr></thead>
                <tbody>
                  {r.snap.social.flatMap((sp) => sp.metrics.map((m, i) => (
                    <tr key={sp.p + m.key}>
                      <td>{i === 0 && <span className="pf-chip"><PlatformChip p={sp.p} showName={false} small /><span className="label">{t(`pf.${sp.p}`)}</span></span>}</td>
                      <td>{t(`metric.${m.key}`)}</td>
                      <td className="num strong">{metricValue(m.key, m.cur, lang)}</td>
                      <td className="num muted">{metricValue(m.key, m.prev, lang)}</td>
                      <td className="num"><Delta d={change(m.cur, m.prev)} /></td>
                    </tr>
                  )))}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {sec.top && (
          <section>
            <h3 className="h2">{t("rep.sec.top")}</h3>
            {r.snap.posts.length === 0 ? <p className="body muted">{t("rpt.noPosts")}</p> : (
              <div className="table-wrap rpt-table">
                <table className="table body">
                  <thead className="caption"><tr><th>#</th><th>{t("rpt.platform")}</th><th>{t("rpt.post")}</th><th className="num">{t("metric.reach")}</th><th className="num">{t("metric.engagement")}</th><th className="num">{t("rpt.score")}</th></tr></thead>
                  <tbody>
                    {r.snap.posts.map((p, i) => (
                      <tr key={p.id}>
                        <td className="strong rank">{i + 1}</td>
                        <td><span className="pf-stack">{p.platforms.map((x) => <PlatformChip key={x} p={x} showName={false} small />)}</span></td>
                        <td className="clip" dir="auto">{p.caption}</td>
                        <td className="num">{int(p.reach, lang)}</td>
                        <td className="num">{int(p.engagement, lang)}</td>
                        <td className="num"><span className={`badge caption ${p.score >= 80 ? "tone-success" : "tone-info"}`}>{p.score}</span></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        )}

        {withWeb && r.snap.web && (
          <section>
            <h3 className="h2">{t("rep.sec.web")}</h3>
            <div className="glance">
              <div><span className="h2 ltr-num">{int(r.snap.web.clicks[0], lang)}</span><span className="caption muted">{t("metric.clicks")} <Delta d={change(r.snap.web.clicks[0], r.snap.web.clicks[1])} /></span></div>
              <div><span className="h2 ltr-num">{compact(r.snap.web.impressions[0], lang)}</span><span className="caption muted">{t("metric.impressions")} <Delta d={change(r.snap.web.impressions[0], r.snap.web.impressions[1])} /></span></div>
              <div><span className="h2 ltr-num">{pct(ctr(r.snap.web.clicks[0], r.snap.web.impressions[0]), lang)}</span><span className="caption muted">{t("metric.ctr")}</span></div>
            </div>
            <div className="table-wrap rpt-table mt-4">
              <table className="table body">
                <thead className="caption"><tr><th>{t("web.q")}</th><th className="num">{t("metric.clicks")}</th><th className="num">{t("metric.impressions")}</th><th className="num">{t("metric.ctr")}</th><th className="num">{t("metric.position")}</th></tr></thead>
                <tbody>
                  {[...r.snap.web.queries].sort((a, b) => b[1] - a[1]).slice(0, 5).map((q) => (
                    <tr key={q[0]}><td><span className="ltr">{q[0]}</span></td><td className="num">{int(q[1], lang)}</td><td className="num">{int(q[2], lang)}</td><td className="num">{pct(ctr(q[1], q[2]), lang)}</td><td className="num muted">{dec(q[3], lang)}</td></tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {sec.recs && (
          <section>
            <h3 className="h2">{t("rep.sec.recs")}</h3>
            <ol className="recos">
              {recs.map((x, i) => (
                <li key={i}>
                  <span className="reco-num label">{i + 1}</span>
                  <div><p className="label ink">{x.title}</p><p className="body">{x.text}</p></div>
                </li>
              ))}
            </ol>
          </section>
        )}
      </div>
      <footer className="rpt-foot caption muted">{t("rpt.foot")}</footer>
    </article>
  );
}
