"use client";

import { getWs } from "@/lib/selectors";
import { useStore } from "@/lib/store";
import type { Notif } from "@/lib/types";

/** Text of a notification in the current language — shared by the bell (App Shell) and screen 16. */
export function useNotifText() {
  const { s, t, fmt } = useStore();
  return (n: Notif) => {
    const v: Record<string, string | number> = { ...n.v };
    if (typeof v.p === "string") v.p = t(`pf.${v.p}`);
    if (typeof v.m === "string") v.m = t(`metric.${v.m}`);
    if (typeof v.ws === "string") v.ws = getWs(s, v.ws)?.name ?? v.ws;
    if (typeof v.r === "string" && n.k !== "n.report") v.r = t(`role.${v.r}`);
    if (typeof v.a === "number") v.a = fmt.money(v.a);
    if (typeof v.plan === "string") v.plan = t(`plan.${v.plan}`);
    return t(n.k, v);
  };
}

/** Where a notification leads (screen 16 opens it). */
export function notifHref(n: Notif): string {
  const k = n.k;
  if (k === "n.drop") return "/dashboard";
  if (k === "n.report") return typeof n.v.r === "string" ? `/reports/${n.v.r}` : "/reports/history";
  if (k === "n.post.failed") return "/posts?status=failed";
  if (k === "n.post.rejected") return "/posts?status=draft";
  if (k.startsWith("n.post.")) return "/posts";
  if (["n.accepted", "n.invited", "n.expired"].includes(k)) return "/settings/team";
  if (["n.connected", "n.synced", "n.revoked", "n.welcome"].includes(k)) return "/settings/accounts";
  if (["n.invoice", "n.plan"].includes(k)) return "/settings/billing";
  if (k === "n.workspace") return "/settings/workspaces";
  return "/settings/profile";
}
