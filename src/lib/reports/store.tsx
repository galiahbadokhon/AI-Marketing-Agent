"use client";

/**
 * Module D (UC-04) store — Reports. Owner: Galiah.
 *
 * A report is a snapshot: when it is generated it copies the numbers of Module C (analytics),
 * the top posts of Module B (published posts) and the client's brand from Module A (workspace
 * name, colours, logo — FR-D03). Old reports therefore never change when new data syncs.
 * Kept in localStorage until the NestJS API exists; each action names its endpoint.
 */
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import data from "@/mock/data.json";
import { getAnalytics, ALERT_DROP_PCT, RANGE_DAYS, type Analytics, type Range } from "../analytics/data";
import { topPosts, type TopPost } from "../analytics/topPosts";
import { addDays, fromAst, todayKey } from "../content/time";
import type { Platform } from "../content/types";
import { duration } from "../seed";
import { getWs } from "../selectors";
import { useStore } from "../store";
import type { State } from "../types";

const STORE_KEY = "tempo.reports.v1";
/** FR-D04: a share link works for 7 days. */
export const SHARE_DAYS = 7;

export type ReportLang = "ar" | "en" | "both";
export const SECTIONS = ["summary", "platforms", "top", "web", "recs"] as const;
export type SectionKey = (typeof SECTIONS)[number];

export interface ReportSnapshot {
  social: Analytics["social"];
  web: Analytics["web"];
  posts: TopPost[];
  threshold: number;
}

export interface Report {
  id: string;
  ws: string;
  /** brand copied from the client workspace (FR-D03) */
  brand: { name: string; c1: string; c2: string; logo: string | null };
  range: Range;
  /** Saudi calendar days, "YYYY-MM-DD" */
  from: string;
  to: string;
  lang: ReportLang;
  sections: Record<SectionKey, boolean>;
  branding: boolean;
  createdAt: number;
  author: string;
  share: { token: string; expires: number } | null;
  snap: ReportSnapshot;
}

export interface GenerateInput {
  range: Range;
  lang: ReportLang;
  sections: Record<SectionKey, boolean>;
  branding: boolean;
}

interface PostLike { id: string; caption: string; platforms: Platform[]; status: string; scheduledAt?: string; reach?: number; engagementRate?: number; score?: number }

const rid = () => "r-" + Math.random().toString(36).slice(2, 9);
const token = () => Array.from({ length: 3 }, () => Math.random().toString(36).slice(2, 7)).join("");

/** Start of a Saudi day and end of another, in ms. */
const dayStart = (key: string) => new Date(fromAst(key, "00:00")).getTime();
const dayEnd = (key: string) => dayStart(addDays(key, 1)) - 1;

function snapshot(s: State, wsId: string, range: Range, from: string, to: string, posts: PostLike[]): ReportSnapshot {
  const a = getAnalytics(s, wsId, range);
  return { social: a.social, web: a.web, posts: topPosts(posts.filter((p) => "ws" in p ? (p as { ws: string }).ws === wsId : true), dayStart(from), dayEnd(to)), threshold: ALERT_DROP_PCT };
}

function brandOf(s: State, wsId: string): Report["brand"] {
  const w = getWs(s, wsId);
  return { name: w?.name ?? "", c1: w?.c1 ?? "", c2: w?.c2 ?? "", logo: w?.logo ?? null };
}

interface SeedReport {
  id: string; ws: string; range: string; endAgo: string; createdAgo: string; lang: string; sharedAgo?: string;
  sections: Record<SectionKey, boolean>; branding: boolean;
}
interface SeedPost { id: string; ws: string; caption: string; platforms: string[]; status: string; dayOffset?: number; time?: string; reach?: number; engagementRate?: number; score?: number }

/** Demo reports from mock/data.json — built from the same mock analytics and posts. */
function seed(s: State): Report[] {
  const today = todayKey();
  const posts: (PostLike & { ws: string })[] = (data.content.posts as SeedPost[]).map((p) => ({
    ...p,
    platforms: p.platforms as Platform[],
    scheduledAt: p.dayOffset !== undefined && p.time ? fromAst(addDays(today, p.dayOffset), p.time) : undefined,
  }));
  return (data.reports.list as SeedReport[]).map((r) => {
    const range = r.range as Range;
    const to = addDays(today, -Math.round(duration(r.endAgo) / 864e5));
    const from = addDays(to, -(RANGE_DAYS[range] - 1));
    const created = Date.now() - duration(r.createdAgo);
    return {
      id: r.id, ws: r.ws, brand: brandOf(s, r.ws), range, from, to, lang: r.lang as ReportLang,
      sections: r.sections, branding: r.branding, createdAt: created, author: s.user.name,
      share: r.sharedAgo ? { token: `demo${r.id.replace(/\W/g, "")}`, expires: Date.now() - duration(r.sharedAgo) + SHARE_DAYS * 864e5 } : null,
      snap: snapshot(s, r.ws, range, from, to, posts),
    };
  });
}

interface ReportsValue {
  /** every report (the share page looks up any of them by token) */
  all: Report[];
  get: (id: string) => Report | undefined;
  byToken: (t: string) => Report | undefined;
  generate: (wsId: string, input: GenerateInput, posts: PostLike[]) => Report;
  share: (id: string) => Report["share"];
}

const Ctx = createContext<ReportsValue | null>(null);

export function ReportsProvider({ children }: { children: ReactNode }) {
  const { s } = useStore();
  const [list, setList] = useState<Report[] | null>(null);

  useEffect(() => {
    let st: Report[] | null = null;
    try {
      const raw = localStorage.getItem(STORE_KEY);
      if (raw) st = JSON.parse(raw) as Report[];
    } catch { /* start from mock data */ }
    setList(st ?? seed(s));
    // seed once, with the state as it is on first load
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!list) return;
    try { localStorage.setItem(STORE_KEY, JSON.stringify(list)); } catch { /* ignore */ }
  }, [list]);

  const generate = useCallback((wsId: string, input: GenerateInput, posts: PostLike[]): Report => {
    const to = todayKey();
    const from = addDays(to, -(RANGE_DAYS[input.range] - 1));
    const r: Report = {
      id: rid(), ws: wsId, brand: brandOf(s, wsId), ...input, from, to,
      createdAt: Date.now(), author: s.user.name, share: null,
      snap: snapshot(s, wsId, input.range, from, to, posts),
    };
    setList((l) => [r, ...(l ?? [])]);
    return r;
  }, [s]);

  const value = useMemo<ReportsValue | null>(() => {
    if (!list) return null;
    return {
      all: list,
      get: (id) => list.find((r) => r.id === id),
      byToken: (t) => list.find((r) => r.share?.token === t),
      /** POST /workspaces/:ws/reports — FR-D01, FR-D02, FR-D03 */
      generate,
      /** POST /reports/:id/share — a new link that works for 7 days (FR-D04) */
      share: (id) => {
        const sh = { token: token(), expires: Date.now() + SHARE_DAYS * 864e5 };
        setList((l) => (l ?? []).map((r) => (r.id === id ? { ...r, share: sh } : r)));
        return sh;
      },
    };
  }, [list, generate]);

  if (!value) return <div className="boot" aria-busy="true" />;
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useReports(): ReportsValue {
  const v = useContext(Ctx);
  if (!v) throw new Error("useReports must be used inside <ReportsProvider>");
  return v;
}

export const shareUrl = (token: string) => (typeof window === "undefined" ? `/share/${token}` : `${window.location.origin}/share/${token}`);
export const daysLeft = (expires: number) => Math.ceil((expires - Date.now()) / 864e5);
