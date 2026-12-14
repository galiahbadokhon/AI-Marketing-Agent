"use client";

import { useMemo, useState } from "react";
import { Alert } from "@/components/Alert";
import { Button } from "@/components/Button";
import { Icon } from "@/components/Icon";
import { Modal } from "@/components/Modal";
import { PlatformPicker } from "@/components/PlatformChip";
import { CAPTION_LIMIT, charCount, fullCaption, overLimit, PLATFORMS } from "@/lib/content/platforms";
import { useContent } from "@/lib/content/store";
import { addDays, astDateKey, astTime, bestSlots, formatDateTime, fromAst, MAX_DAYS_AHEAD, todayKey } from "@/lib/content/time";
import type { Platform } from "@/lib/content/types";
import { currentWs } from "@/lib/selectors";
import { useStore } from "@/lib/store";

/**
 * Schedule post — UC-02 steps 7–9, FR-B05. Owner: Mays.
 * Saudi time, up to 90 days ahead, the best 3 slots of the week, caption length checked per platform.
 */
export function ScheduleModal({
  caption,
  hashtags,
  platforms: initial,
  scheduledAt,
  editing,
  onClose,
  onConfirm,
}: {
  caption: string;
  hashtags: string[];
  platforms: Platform[];
  scheduledAt?: string;
  editing?: boolean;
  onClose: () => void;
  onConfirm: (platforms: Platform[], iso: string) => void;
}) {
  const { t, lang, s } = useStore();
  const { needsApproval } = useContent();
  const cal = s.user.calendar;
  const slots = useMemo(() => bestSlots(), []);
  const future = scheduledAt && new Date(scheduledAt).getTime() > Date.now();
  const [platforms, setPlatforms] = useState<Platform[]>(initial);
  const [date, setDate] = useState(future ? astDateKey(scheduledAt!) : slots[0]?.date ?? todayKey());
  const [time, setTime] = useState(future ? astTime(scheduledAt!) : slots[0]?.time ?? "21:00");
  const [tried, setTried] = useState(false);

  const text = fullCaption(caption, hashtags);
  const n = charCount(text);
  const tooLong = overLimit(text, platforms);
  const iso = date && time ? fromAst(date, time) : "";

  // UC-02 step 8 / alt. 8a: every chosen platform must be connected in this workspace.
  const notConnected = platforms.filter((p) => !s.accounts[currentWs(s).id]?.[p]);
  const error = (() => {
    if (platforms.length === 0) return t("schedule.errPlatforms");
    if (notConnected.length) return t("schedule.errNotConnected", { platforms: notConnected.map((p) => t(`pf.${p}`)).join("، ") });
    if (tooLong.length) return t("schedule.errLength", { platforms: tooLong.map((p) => t(`pf.${p}`)).join("، ") });
    if (!iso) return t("schedule.errDate");
    if (new Date(iso).getTime() <= Date.now()) return t("schedule.errPast");
    if (date > addDays(todayKey(), MAX_DAYS_AHEAD)) return t("schedule.errFar");
    return "";
  })();

  return (
    <Modal
      title={t(editing ? "schedule.editTitle" : "schedule.title")}
      onClose={onClose}
      wide
      footer={
        <>
          <Button onClick={onClose}>{t("c.cancel")}</Button>
          <Button
            variant="primary"
            icon={needsApproval ? "send" : "calendar"}
            iconDir={needsApproval}
            onClick={() => {
              setTried(true);
              if (!error) onConfirm(platforms, iso);
            }}
          >
            {t(needsApproval ? "schedule.submitApproval" : "schedule.submit")}
          </Button>
        </>
      }
    >
      <div className="stack">
        <div className="field">
          <span className="field-label label">{t("schedule.caption")}</span>
          <div className="caption-preview body" dir="auto">
            {text}
          </div>
          <div className="limit-row caption">
            {platforms.map((p) => (
              <span key={p} className={n > CAPTION_LIMIT[p] ? "over" : ""}>
                {t(`pf.${p}`)} <span className="ltr">{n}/{CAPTION_LIMIT[p]}</span>
              </span>
            ))}
          </div>
        </div>

        <div className="field">
          <span className="field-label label">{t("schedule.platforms")}</span>
          <PlatformPicker value={platforms} onChange={setPlatforms} options={PLATFORMS} label={t("schedule.platforms")} />
        </div>

        <div className="field">
          <span className="field-label label">{t("schedule.bestTimes")}</span>
          <div className="slots">
            {slots.map((sl) => (
              <button
                key={sl.iso}
                type="button"
                className="slot caption"
                aria-pressed={sl.date === date && sl.time === time}
                onClick={() => {
                  setDate(sl.date);
                  setTime(sl.time);
                }}
              >
                <Icon name="clock" small />
                {formatDateTime(sl.iso, lang, cal)}
              </button>
            ))}
          </div>
        </div>

        <div className="grid-2">
          <div className="field">
            <label className="field-label label" htmlFor="sch-date">
              {t("schedule.date")}
            </label>
            <input id="sch-date" className="input body" type="date" value={date} min={todayKey()} max={addDays(todayKey(), MAX_DAYS_AHEAD)} onChange={(e) => setDate(e.target.value)} />
          </div>
          <div className="field">
            <label className="field-label label" htmlFor="sch-time">
              {t("schedule.time")}
            </label>
            <input id="sch-time" className="input body" type="time" value={time} onChange={(e) => setTime(e.target.value)} />
          </div>
        </div>
        <p className="caption muted row">
          <Icon name="globe" small /> {t("schedule.ast")}
        </p>

        {needsApproval && (
          <Alert tone="warning" icon="checkCircle">
            {t("schedule.approvalNote")}
          </Alert>
        )}
        {tried && error && (
          <Alert tone="danger" icon="alert" actions={notConnected.length ? <Button href="/settings/accounts">{t("studio.connect")}</Button> : undefined}>
            {error}
          </Alert>
        )}
      </div>
    </Modal>
  );
}
