"use client";

import { useMemo, useState } from "react";
import { Button } from "@/components/Button";
import { Icon } from "@/components/Icon";
import { PlatformChip } from "@/components/PlatformChip";
import { SegmentedControl } from "@/components/SegmentedControl";
import { StatusBadge } from "@/components/StatusBadge";
import { useTitle } from "@/components/useTitle";
import { ContentTabs } from "@/features/content/ContentTabs";
import { PostDetailModal } from "@/features/content/PostDetailModal";
import { useContent } from "@/lib/content/store";
import { addDays, astDateKey, formatDayLabel, formatHijriRange, formatMonth, formatTime, keyToUtcDate, todayKey, weekdayNames } from "@/lib/content/time";
import type { Post, PostStatus } from "@/lib/content/types";
import { currentWs } from "@/lib/selectors";
import { useStore } from "@/lib/store";

type View = "month" | "week";
const SHOWN: PostStatus[] = ["pending", "scheduled", "published", "failed"];
const MAX_IN_CELL = 3;

/** Content Calendar — FR-B05: one calendar per client workspace (FR-A03), Saudi time, Hijri month shown (NFR-09). Owner: Mays. */
export default function CalendarPage() {
  const { t, lang, s } = useStore();
  const { posts } = useContent();
  const ws = currentWs(s);
  useTitle(t("calendar.title"));
  const [view, setView] = useState<View>("month");
  const [cursor, setCursor] = useState(todayKey());
  const [openId, setOpenId] = useState<string | null>(null);
  const today = todayKey();

  const byDay = useMemo(() => {
    const map = new Map<string, Post[]>();
    for (const p of posts) {
      if (!p.scheduledAt || !SHOWN.includes(p.status)) continue;
      const k = astDateKey(p.scheduledAt);
      map.set(k, [...(map.get(k) ?? []), p]);
    }
    for (const list of map.values()) list.sort((a, b) => a.scheduledAt!.localeCompare(b.scheduledAt!));
    return map;
  }, [posts]);

  const startOfWeek = (key: string) => addDays(key, -keyToUtcDate(key).getUTCDay());
  const monthStart = cursor.slice(0, 8) + "01";
  const days =
    view === "week"
      ? Array.from({ length: 7 }, (_, i) => addDays(startOfWeek(cursor), i))
      : (() => {
          const first = startOfWeek(monthStart);
          const lastDay = addDays(addDays(monthStart, 32).slice(0, 8) + "01", -1);
          const span = Math.round((keyToUtcDate(lastDay).getTime() - keyToUtcDate(first).getTime()) / 864e5) + 1;
          return Array.from({ length: Math.ceil(span / 7) * 7 }, (_, i) => addDays(first, i));
        })();

  const move = (dir: 1 | -1) => setCursor(view === "week" ? addDays(cursor, dir * 7) : addDays(monthStart, dir === 1 ? 32 : -1).slice(0, 8) + "01");
  const title = view === "month" ? formatMonth(monthStart, lang) : `${formatDayLabel(days[0], lang)} – ${formatDayLabel(days[6], lang)}`;

  return (
    <>
      <ContentTabs />
      <div className="page-head">
        <div>
          <h1 className="h1">{t("calendar.title")}</h1>
          <p className="body">{t("calendar.subtitle", { client: ws.name })}</p>
        </div>
        <Button variant="primary" icon="plus" href="/studio">
          {t("calendar.newPost")}
        </Button>
      </div>

      <div className="card cal">
        <div className="cal-toolbar">
          <div className="row">
            <button type="button" className="icon-btn" onClick={() => move(-1)} aria-label={t("calendar.prev")}>
              <Icon name="chevLeft" className="icon-dir" />
            </button>
            <button type="button" className="icon-btn" onClick={() => move(1)} aria-label={t("calendar.next")}>
              <Icon name="chevRight" className="icon-dir" />
            </button>
            <Button onClick={() => setCursor(today)}>{t("calendar.today")}</Button>
          </div>
          <div className="cal-title">
            <h2 className="h2">{title}</h2>
            <span className="caption muted">{formatHijriRange(days[0], days[days.length - 1], lang)}</span>
          </div>
          <SegmentedControl<View>
            label={t("calendar.title")}
            value={view}
            onChange={setView}
            options={[
              { value: "month", label: t("calendar.month") },
              { value: "week", label: t("calendar.week") },
            ]}
          />
        </div>

        <div className={`cal-grid cal-${view}`}>
          {weekdayNames(lang).map((d) => (
            <div key={d} className="cal-dow caption">
              {d}
            </div>
          ))}
          {days.map((key) => {
            const list = byDay.get(key) ?? [];
            const outside = view === "month" && key.slice(0, 7) !== monthStart.slice(0, 7);
            const limit = view === "month" ? MAX_IN_CELL : 99;
            return (
              <div key={key} className={`cal-cell ${outside ? "is-outside" : ""} ${key === today ? "is-today" : ""}`}>
                <div className="cal-date caption">{view === "week" ? formatDayLabel(key, lang) : Number(key.slice(8))}</div>
                {list.slice(0, limit).map((p) => (
                  <button key={p.id} type="button" className={`cal-post caption st-${p.status}`} onClick={() => setOpenId(p.id)}>
                    <span className="cal-time ltr">{formatTime(p.scheduledAt!, lang)}</span>
                    <span className="pf-stack">
                      {p.platforms.map((pl) => (
                        <PlatformChip key={pl} p={pl} showName={false} small />
                      ))}
                    </span>
                    {view === "week" && (
                      <>
                        <span className="cal-text" dir="auto">
                          {p.caption}
                        </span>
                        <StatusBadge status={p.status} />
                      </>
                    )}
                  </button>
                ))}
                {list.length > limit && (
                  <button
                    type="button"
                    className="link-btn caption"
                    onClick={() => {
                      setCursor(key);
                      setView("week");
                    }}
                  >
                    {t("calendar.more", { n: list.length - limit })}
                  </button>
                )}
                {view === "week" && list.length === 0 && <span className="caption muted">{t("calendar.nothing")}</span>}
              </div>
            );
          })}
        </div>

        <div className="cal-legend">
          {SHOWN.map((st) => (
            <StatusBadge key={st} status={st} />
          ))}
        </div>
      </div>

      {openId && <PostDetailModal postId={openId} onClose={() => setOpenId(null)} />}
    </>
  );
}
