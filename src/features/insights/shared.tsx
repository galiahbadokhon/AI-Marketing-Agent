"use client";

import { useEffect, useState, type ReactNode } from "react";
import { RANGES, type Range } from "@/lib/analytics/data";
import { addDays, keyToUtcDate, todayKey } from "@/lib/content/time";
import { useStore } from "@/lib/store";
import { Button } from "@/components/Button";
import { Card } from "@/components/Card";
import { Icon } from "@/components/Icon";
import { SegmentedControl } from "@/components/SegmentedControl";

/** Modules C + D helpers shared by Dashboard, Website analytics and Reports. Owner: Galiah. */

const RANGE_KEY = "tempo.range";

/** Dashboard and Website analytics remember the same date range. */
export function useRange(): [Range, (r: Range) => void] {
  const [r, setR] = useState<Range>("7d");
  useEffect(() => {
    try {
      const v = localStorage.getItem(RANGE_KEY);
      if (v === "7d" || v === "30d") setR(v);
    } catch { /* ignore */ }
  }, []);
  const set = (v: Range) => {
    setR(v);
    try { localStorage.setItem(RANGE_KEY, v); } catch { /* ignore */ }
  };
  return [r, set];
}

export function RangePicker({ value, onChange }: { value: Range; onChange: (r: Range) => void }) {
  const { t } = useStore();
  return <SegmentedControl label={t("an.range")} value={value} onChange={onChange} options={RANGES.map((r) => ({ value: r, label: t(`range.${r}`) }))} />;
}

/** Axis labels for a daily series that ends today: weekday for 7 days, day + month for longer. */
export function useDayLabels(n: number) {
  const { fmt } = useStore();
  const end = todayKey();
  return Array.from({ length: n }, (_, i) => {
    const d = keyToUtcDate(addDays(end, i - n + 1)).getTime();
    return n <= 7 ? fmt.date(d, { weekday: "short", day: undefined, month: undefined, year: undefined }) : fmt.date(d, { day: "numeric", month: "short", year: undefined });
  });
}

/** "1 – 21 Nov 2026" for two Saudi day keys. */
export function usePeriod() {
  const { fmt } = useStore();
  return (from: string, to: string) => `${fmt.date(keyToUtcDate(from).getTime())} – ${fmt.date(keyToUtcDate(to).getTime())}`;
}

/** Nothing to show yet → send the user to Settings › Connected accounts (Module A, FR-A02). */
export function NoData({ title, body, extra }: { title: string; body: string; extra?: ReactNode }) {
  const { t } = useStore();
  return (
    <Card className="placeholder">
      <div className="big-icon tone-info"><Icon name="chart" /></div>
      <h2 className="h2">{title}</h2>
      <p className="body">{body}</p>
      <div className="row row-center mt-6">
        <Button variant="primary" icon="link" href="/settings/accounts">{t("dash.empty.cta")}</Button>
        {extra}
      </div>
    </Card>
  );
}
