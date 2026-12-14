"use client";

import { Badge } from "@/components/Badge";
import { Button } from "@/components/Button";
import { Icon } from "@/components/Icon";
import { CAPTION_LIMIT, charCount, fullCaption } from "@/lib/content/platforms";
import { formatDateTime } from "@/lib/content/time";
import type { Platform, Variant } from "@/lib/content/types";
import { useStore } from "@/lib/store";

/**
 * One AI draft — modelled on the "AI Content Suggestion" card of presentation slide 5. Owner: Mays.
 * Engagement score (FR-B03), in-line edit with live character count per platform (FR-B04),
 * English translation, hashtags, best time to post, "High reach", 1–5 star rating (UC-02 step 6).
 */
export function DraftCard({
  variant,
  rank,
  platforms,
  bestTimeIso,
  onChange,
  onSave,
  onSchedule,
  disabled,
}: {
  variant: Variant;
  rank: number;
  platforms: Platform[];
  bestTimeIso?: string;
  onChange: (v: Variant) => void;
  onSave: () => void;
  onSchedule: () => void;
  disabled?: boolean;
}) {
  const { t, lang, s } = useStore();
  const n = charCount(fullCaption(variant.text, variant.hashtags));

  return (
    <article className={`card draft ${rank === 0 ? "draft-best" : ""}`}>
      <div className="draft-head">
        <div className="row">
          <span className="draft-icon" aria-hidden="true">
            <Icon name="sparkles" small />
          </span>
          <span className="label">
            {t("studio.suggestion")} #{rank + 1}
          </span>
          {rank === 0 && <Badge tone="info">{t("studio.best")}</Badge>}
        </div>
        <div className="score caption">
          <span className="muted">{t("studio.score")}</span>
          <span className="score-bar" aria-hidden="true">
            <span style={{ width: `${variant.score}%` }} />
          </span>
          <b className="label">{variant.score}</b>
        </div>
      </div>

      <textarea
        className="textarea draft-text"
        dir="auto"
        rows={Math.min(8, Math.max(3, variant.text.split("\n").length + 1))}
        value={variant.text}
        aria-label={`${t("studio.suggestion")} #${rank + 1}`}
        onChange={(e) => onChange({ ...variant, text: e.target.value })}
      />

      {variant.translation !== undefined && (
        <div className="field">
          <span className="eyebrow caption">{t("studio.translation")}</span>
          <textarea className="textarea body" dir="ltr" rows={2} value={variant.translation} aria-label={t("studio.translation")} onChange={(e) => onChange({ ...variant, translation: e.target.value })} />
        </div>
      )}

      {variant.hashtags.length > 0 && (
        <div className="tags">
          {variant.hashtags.map((h) => (
            <button key={h} type="button" className="tag caption" dir="auto" onClick={() => onChange({ ...variant, hashtags: variant.hashtags.filter((x) => x !== h) })}>
              {h} <Icon name="x" small />
            </button>
          ))}
        </div>
      )}

      <div className="limit-row caption">
        {platforms.map((p) => (
          <span key={p} className={n > CAPTION_LIMIT[p] ? "over" : ""}>
            {t(`pf.${p}`)} <span className="ltr">{n}/{CAPTION_LIMIT[p]}</span>
          </span>
        ))}
      </div>

      <div className="draft-foot">
        {bestTimeIso && (
          <span className="caption muted row">
            <Icon name="clock" small />
            {t("studio.bestTime")}: <b className="ink">{formatDateTime(bestTimeIso, lang, s.user.calendar)}</b>
            {variant.score >= 80 && <span className="high-reach">{t("studio.highReach")}</span>}
          </span>
        )}
        <div className="stars" role="group" aria-label={t("studio.rate")}>
          {[1, 2, 3, 4, 5].map((v) => (
            <button key={v} type="button" aria-label={`${v}/5`} aria-pressed={variant.rating === v} className={variant.rating && v <= variant.rating ? "lit" : ""} onClick={() => onChange({ ...variant, rating: v })}>
              <Icon name="star" small />
            </button>
          ))}
        </div>
      </div>

      <div className="draft-actions">
        <Button onClick={onSave} disabled={disabled}>
          {t("studio.saveDraft")}
        </Button>
        <Button variant={rank === 0 ? "primary" : "secondary"} icon="calendar" onClick={onSchedule} disabled={disabled}>
          {t("studio.schedule")}
        </Button>
      </div>
    </article>
  );
}
