"use client";

import { useMemo, useState } from "react";
import { Alert } from "@/components/Alert";
import { Button } from "@/components/Button";
import { Card } from "@/components/Card";
import { Icon } from "@/components/Icon";
import { PlatformPicker } from "@/components/PlatformChip";
import { TextField } from "@/components/TextField";
import { useToast } from "@/components/Toast";
import { useTitle } from "@/components/useTitle";
import { ContentTabs } from "@/features/content/ContentTabs";
import { DraftCard } from "@/features/content/DraftCard";
import { ScheduleModal } from "@/features/content/ScheduleModal";
import { PLATFORMS } from "@/lib/content/platforms";
import { BRAND_STYLE_TEMPLATE, topExamples, useContent } from "@/lib/content/store";
import { bestSlots, formatDateTime } from "@/lib/content/time";
import type { Dialect, GenerateResponse, Occasion, Platform, Tone, Variant } from "@/lib/content/types";
import { currentWs } from "@/lib/selectors";
import { useStore } from "@/lib/store";

const DIALECTS: Dialect[] = ["najdi", "hijazi", "msa", "english", "both"]; // FR-B01
const TONES: Tone[] = ["playful", "elegant"]; // report §7.5
const OCCASIONS: Occasion[] = ["none", "white_friday", "ramadan", "eid", "national_day", "founding_day"]; // report §4 + slide 5
const MAX_BRIEF = 500; // UC-02 step 2

/** AI Content Studio — UC-02 steps 1–6 (FR-B01 … FR-B04). Owner: Mays. */
export default function StudioPage() {
  const { t, lang, s } = useStore();
  const toast = useToast();
  const c = useContent();
  const ws = currentWs(s);
  useTitle(t("studio.title"));

  const [brief, setBrief] = useState("");
  const [dialect, setDialect] = useState<Dialect>(ws.lang === "en" ? "english" : "hijazi");
  const [platforms, setPlatforms] = useState<Platform[]>(["instagram", "x"]);
  const [tone, setTone] = useState<Tone>("playful");
  const [occasion, setOccasion] = useState<Occasion>("none");
  const [variants, setVariants] = useState<Variant[]>([]);
  const [meta, setMeta] = useState<{ source: GenerateResponse["source"]; usedTemplate: boolean; filtered: number } | null>(null);
  const [loading, setLoading] = useState(false);
  const [failed, setFailed] = useState(false);
  const [tried, setTried] = useState(false);
  const [scheduling, setScheduling] = useState<Variant | null>(null);

  const slots = useMemo(() => bestSlots(), []);
  const examples = useMemo(() => topExamples(c.posts), [c.posts]);
  // UC-02 preconditions: a role that may create, remaining AI credits (alt. 3a), a connected social account.
  const socialConnected = PLATFORMS.some((p) => s.accounts[ws.id]?.[p]);
  const blockReason: "viewer" | "credits" | "accounts" | null = !c.canCreate ? "viewer" : c.aiCredits <= 0 ? "credits" : !socialConnected ? "accounts" : null;
  const blocked = blockReason === "viewer" ? t("studio.viewerBlocked") : blockReason === "credits" ? t("studio.noCredits") : blockReason === "accounts" ? t("studio.noAccounts") : "";

  async function generate() {
    setTried(true);
    setFailed(false);
    if (!brief.trim() || platforms.length === 0 || blocked) return;
    setLoading(true);
    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ brief, dialect, platforms, tone, occasion, examples, brandStyleTemplate: BRAND_STYLE_TEMPLATE }),
      });
      if (!res.ok) throw new Error(String(res.status));
      const data = (await res.json()) as GenerateResponse;
      setVariants(data.variants);
      setMeta({ source: data.source, usedTemplate: data.usedTemplate, filtered: data.filtered });
      c.spendCredit();
    } catch {
      setFailed(true); // UC-02 alt. flow 4b — the brief is kept
    } finally {
      setLoading(false);
    }
  }

  const save = (v: Variant) => {
    c.createPost({ caption: v.text, translation: v.translation, hashtags: v.hashtags, platforms, dialect, score: v.score });
    toast(t("studio.savedDraft"));
  };

  const confirmSchedule = (v: Variant, chosen: Platform[], iso: string) => {
    const post = c.createPost({ caption: v.text, translation: v.translation, hashtags: v.hashtags, platforms: chosen, dialect, score: v.score });
    const status = c.schedulePost(post.id, chosen, iso);
    toast(status === "pending" ? t("schedule.sent") : t("schedule.scheduled", { when: formatDateTime(iso, lang, s.user.calendar) }));
    setScheduling(null);
  };

  return (
    <>
      <ContentTabs />
      <div className="page-head">
        <div>
          <h1 className="h1">{t("studio.title")}</h1>
          <p className="body">{t("studio.subtitle")}</p>
        </div>
        <span className="credits caption">
          <Icon name="sparkles" small />
          {t("studio.credits", { n: c.aiCredits })}
        </span>
      </div>

      <div className="studio">
        <Card className="studio-form" onSubmit={generate}>
          <div className="stack">
            <TextField
              id="brief"
              label={t("studio.brief")}
              value={brief}
              onChange={setBrief}
              placeholder={t("studio.briefPlaceholder")}
              hint="studio.briefHelp"
              error={tried && !brief.trim() ? "studio.briefRequired" : undefined}
              counter={MAX_BRIEF}
              multiline
              rows={4}
            />

            <div className="field">
              <span className="field-label label" id="dialect-l">
                {t("studio.dialect")}
              </span>
              <div className="pills" role="radiogroup" aria-labelledby="dialect-l">
                {DIALECTS.map((d) => (
                  <button key={d} type="button" role="radio" aria-checked={dialect === d} className="pill label" onClick={() => setDialect(d)}>
                    {t(`dialect.${d}`)}
                  </button>
                ))}
              </div>
            </div>

            <div className="field">
              <span className="field-label label">{t("studio.platforms")}</span>
              <PlatformPicker value={platforms} onChange={setPlatforms} options={PLATFORMS} label={t("studio.platforms")} />
              {tried && platforms.length === 0 && (
                <div className="field-error caption" role="alert">
                  {t("studio.platformsRequired")}
                </div>
              )}
            </div>

            <div className="grid-2">
              <div className="field">
                <label className="field-label label" htmlFor="tone">
                  {t("studio.tone")}
                </label>
                <select id="tone" className="select body" value={tone} onChange={(e) => setTone(e.target.value as Tone)}>
                  {TONES.map((x) => (
                    <option key={x} value={x}>
                      {t(`tone.${x}`)}
                    </option>
                  ))}
                </select>
              </div>
              <div className="field">
                <label className="field-label label" htmlFor="occasion">
                  {t("studio.occasion")}
                </label>
                <select id="occasion" className="select body" value={occasion} onChange={(e) => setOccasion(e.target.value as Occasion)}>
                  {OCCASIONS.map((x) => (
                    <option key={x} value={x}>
                      {t(`occasion.${x}`)}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {blocked && (
              <Alert
                tone="warning"
                icon="alert"
                actions={
                  blockReason === "credits" ? (
                    <Button href="/settings/billing">{t("studio.upgrade")}</Button>
                  ) : blockReason === "accounts" ? (
                    <Button href="/settings/accounts">{t("studio.connect")}</Button>
                  ) : undefined
                }
              >
                {blocked}
              </Alert>
            )}

            <Button type="submit" variant="primary" icon="sparkles" loading={loading} disabled={Boolean(blocked) || loading} block>
              {loading ? t("studio.generating") : t("studio.generate")}
            </Button>
          </div>
        </Card>

        <section className="studio-results" aria-live="polite">
          {failed && (
            <Alert
              tone="danger"
              icon="alert"
              actions={
                <Button icon="refresh" onClick={generate}>
                  {t("c.retry")}
                </Button>
              }
            >
              {t("studio.error")}
            </Alert>
          )}

          {loading ? (
            <div className="stack">
              {[0, 1, 2].map((i) => (
                <div key={i} className="card skeleton" />
              ))}
            </div>
          ) : variants.length === 0 ? (
            <div className="card studio-empty">
              <div className="big-icon tone-info">
                <Icon name="sparkles" />
              </div>
              <h2 className="h2">{t("studio.emptyTitle")}</h2>
              <p className="body muted">{t("studio.emptyText")}</p>
            </div>
          ) : (
            <>
              <div className="results-head">
                <h2 className="h2">{t("studio.results")}</h2>
                {meta && (
                  <span className="caption muted">
                    {meta.source === "ai" ? t("studio.sourceAi") : t("studio.sourceDemo")} ·{" "}
                    {meta.usedTemplate ? t("studio.usedTemplate") : t("studio.usedExamples", { n: Math.min(10, examples.length) })}
                    {meta.filtered > 0 && ` · ${t("studio.filtered", { n: meta.filtered })}`}
                  </span>
                )}
                <span className="grow" />
                <Button icon="refresh" onClick={generate} disabled={Boolean(blocked)}>
                  {t("studio.regenerate")}
                </Button>
              </div>
              <div className="stack">
                {variants.map((v, i) => (
                  <DraftCard
                    key={v.id}
                    variant={v}
                    rank={i}
                    platforms={platforms}
                    bestTimeIso={slots[i % Math.max(1, slots.length)]?.iso}
                    disabled={!c.canCreate}
                    onChange={(nv) => setVariants((all) => all.map((x) => (x.id === nv.id ? nv : x)))}
                    onSave={() => save(v)}
                    onSchedule={() => setScheduling(v)}
                  />
                ))}
              </div>
            </>
          )}
        </section>
      </div>

      {scheduling && (
        <ScheduleModal
          caption={scheduling.text}
          hashtags={scheduling.hashtags}
          platforms={platforms}
          onClose={() => setScheduling(null)}
          onConfirm={(chosen, iso) => confirmSchedule(scheduling, chosen, iso)}
        />
      )}
    </>
  );
}
