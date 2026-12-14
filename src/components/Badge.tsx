import type { ReactNode } from "react";
import type { IconName } from "@/lib/icons";
import type { Tone } from "@/lib/types";
import { Icon } from "./Icon";

/**
 * Badge — status label using the Design System status colour pairs (§01):
 * neutral = line / ink-muted · success = mint-100 / mint-700 · info = purple-100 / purple-700 ·
 * warning = warning-100 / warning-700 · danger = danger-100 / danger-700.
 * (Post statuses use StatusBadge; this one is for account, invite and invoice states.)
 */
export function Badge({ tone = "neutral", dot, icon, children }: { tone?: Tone | "navy"; dot?: boolean; icon?: IconName; children: ReactNode }) {
  return (
    <span className={`badge caption tone-${tone}`}>
      {dot && <span className="dot" />}
      {icon && <Icon name={icon} small />}
      {children}
    </span>
  );
}
