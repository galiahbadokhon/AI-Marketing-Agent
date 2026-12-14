"use client";

import { absPct } from "@/lib/analytics/format";
import { useStore } from "@/lib/store";

/**
 * KpiCard — Design System §04 (owner: Galiah). Label, big number (.kpi) and the change
 * against the previous period. Up = mint, down = danger; a drop past the alert threshold
 * (FR-C05) also gets a red border.
 */
export function KpiCard({ label, value, delta, alert }: { label: string; value: string; delta?: number; alert?: boolean }) {
  return (
    <div className={`card kpi-card ${alert ? "is-alert" : ""}`}>
      <p className="label muted">{label}</p>
      <p className="kpi ltr-num">{value}</p>
      {delta !== undefined && <Growth delta={delta} />}
    </div>
  );
}

/** "↑ 12.4%" — the change against the previous period of the same length. */
export function Growth({ delta, small }: { delta: number; small?: boolean }) {
  const { t, s } = useStore();
  const up = delta >= 0;
  return (
    <span className={`growth ${small ? "caption" : "label"} ${up ? "up" : "down"}`} title={t("an.vsPrev")}>
      <span aria-hidden="true">{up ? "↑" : "↓"}</span>
      <span className="sr-only">{t(up ? "an.up" : "an.down")}</span>
      {absPct(delta, s.lang)}%
    </span>
  );
}
