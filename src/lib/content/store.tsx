"use client";

/**
 * Module B store (UC-02) — owner: Mays.
 *
 * Sits inside Reman's StoreProvider and reads from it: the current client workspace (FR-A03),
 * the signed-in user and their role (FR-A04), the plan (Table 4) and the shared notification bell.
 * Posts are kept per workspace in localStorage until the NestJS API exists; every action names
 * the endpoint it will call.
 */
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import data from "@/mock/data.json";
import { currentWs, me } from "../selectors";
import { useStore } from "../store";
import type { Role } from "../types";
import { addDays, fromAst, todayKey } from "./time";
import type { Platform, Post, PostStatus, PublishError } from "./types";

const STORE_KEY = "tempo.content.v5"; // v5: more published Noon posts for Top posts (Module C + D)

interface ContentState {
  posts: Post[];
  aiCredits: number;
  /** per workspace: "Approve Post extends UC-02 when a workspace requires approval" (report §9.3) */
  requiresApproval: Record<string, boolean>;
}

interface SeedPost {
  id: string;
  ws: string;
  caption: string;
  translation?: string;
  hashtags: string[];
  platforms: string[];
  status: string;
  dayOffset?: number;
  time?: string;
  dialect?: string;
  score?: number;
  reach?: number;
  engagementRate?: number;
  errorCode?: string;
  author: string;
}

function seed(): ContentState {
  const now = new Date().toISOString();
  const today = todayKey();
  const posts = (data.content.posts as SeedPost[]).map(
    (p): Post => ({
      id: p.id,
      ws: p.ws,
      caption: p.caption,
      translation: p.translation,
      hashtags: p.hashtags,
      platforms: p.platforms as Platform[],
      status: p.status as PostStatus,
      scheduledAt: p.dayOffset !== undefined && p.time ? fromAst(addDays(today, p.dayOffset), p.time) : undefined,
      dialect: p.dialect as Post["dialect"],
      score: p.score,
      reach: p.reach,
      engagementRate: p.engagementRate,
      errorCode: p.errorCode as PublishError | undefined,
      author: p.author,
      createdAt: now,
      updatedAt: now,
      comments: [],
    }),
  );
  return { posts, aiCredits: data.content.aiCredits, requiresApproval: { ...data.content.requiresApproval } };
}

export const BRAND_STYLE_TEMPLATE = data.content.brandStyleTemplate;

/** FR-B02: captions of the 10 posts with the highest engagement in the last 30 days. */
export function topExamples(posts: Post[]): string[] {
  const since = Date.now() - 30 * 864e5;
  return posts
    .filter((p) => p.status === "published" && p.scheduledAt && new Date(p.scheduledAt).getTime() >= since)
    .sort((a, b) => (b.engagementRate ?? 0) - (a.engagementRate ?? 0))
    .slice(0, 10)
    .map((p) => p.caption);
}

interface ContentValue {
  /** posts of the current client workspace only */
  posts: Post[];
  aiCredits: number;
  role: Role;
  /** FR-A04: Viewers only view */
  canCreate: boolean;
  /** FR-A04 + role descriptions: Owner and Admin approve and schedule */
  canApprove: boolean;
  /** this workspace requires approval (UC-02 step 9) */
  requiresApproval: boolean;
  /** …and the current user is an Editor, so their posts wait for an Owner/Admin */
  needsApproval: boolean;
  setRequiresApproval: (v: boolean) => void;
  getPost: (id: string) => Post | undefined;
  createPost: (d: Partial<Post> & Pick<Post, "caption" | "platforms">) => Post;
  updatePost: (id: string, patch: Partial<Post>) => void;
  deletePost: (id: string) => void;
  schedulePost: (id: string, platforms: Platform[], iso: string) => PostStatus;
  approvePost: (id: string) => void;
  rejectPost: (id: string, comment: string) => void;
  retryPost: (id: string) => void;
  moveToDraft: (id: string) => void;
  spendCredit: () => boolean;
}

const Ctx = createContext<ContentValue | null>(null);
const uid = () => "p-" + Math.random().toString(36).slice(2, 9);
const short = (c: string) => (Array.from(c).length > 40 ? Array.from(c).slice(0, 40).join("") + "…" : c);

export function ContentProvider({ children }: { children: ReactNode }) {
  const { s, actions } = useStore();
  const [state, setState] = useState<ContentState | null>(null);
  const ws = currentWs(s).id;
  const user = me(s);
  const role = user.role;

  useEffect(() => {
    let st: ContentState | null = null;
    try {
      const raw = localStorage.getItem(STORE_KEY);
      if (raw) st = JSON.parse(raw) as ContentState;
    } catch {
      /* start from mock data */
    }
    setState(st ?? seed());
  }, []);

  useEffect(() => {
    if (!state) return;
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify(state));
    } catch {
      /* ignore */
    }
  }, [state]);

  // Stand-in for the Publish Worker (report §12): posts whose time has come are published,
  // and the author is notified (UC-02 step 12).
  const stateRef = useRef(state);
  stateRef.current = state;
  const notifyRef = useRef<(p: Post) => void>(() => {});
  notifyRef.current = (p) => {
    if (p.author === user.name) actions.pushNotif("n.post.published", { c: short(p.caption) }, "success", "check");
  };
  useEffect(() => {
    const tick = () => {
      const st = stateRef.current;
      if (!st) return;
      const now = Date.now();
      const due = st.posts.filter((p) => p.status === "scheduled" && p.scheduledAt && new Date(p.scheduledAt).getTime() <= now);
      if (!due.length) return;
      const ids = new Set(due.map((p) => p.id));
      setState((cur) =>
        cur
          ? {
              ...cur,
              posts: cur.posts.map((p) =>
                ids.has(p.id)
                  ? { ...p, status: "published" as const, reach: 2000 + Math.round(Math.random() * 30000), engagementRate: Math.round((2 + Math.random() * 4) * 10) / 10, updatedAt: new Date().toISOString() }
                  : p,
              ),
            }
          : cur,
      );
      due.forEach((p) => notifyRef.current(p));
    };
    const id = setInterval(tick, 20000);
    const first = setTimeout(tick, 1000);
    return () => {
      clearInterval(id);
      clearTimeout(first);
    };
  }, []);

  const mutate = useCallback((id: string, patch: (p: Post) => Partial<Post>) => {
    setState((st) => (st ? { ...st, posts: st.posts.map((p) => (p.id === id ? { ...p, ...patch(p), updatedAt: new Date().toISOString() } : p)) } : st));
  }, []);

  const value = useMemo<ContentValue | null>(() => {
    if (!state) return null;
    const wsPosts = state.posts.filter((p) => p.ws === ws);
    const find = (id: string) => state.posts.find((p) => p.id === id);
    const requiresApproval = Boolean(state.requiresApproval[ws]);
    const needsApproval = requiresApproval && role === "editor";
    /** The user story "As a team editor, I want to be notified…" — notify only the post's author. */
    const notifyAuthor = (id: string, k: string, kind: "success" | "warning", icon: "check" | "comment") => {
      const p = find(id);
      if (p && p.author === user.name) actions.pushNotif(k, { c: short(p.caption) }, kind, icon);
    };
    return {
      posts: wsPosts,
      aiCredits: state.aiCredits,
      role,
      canCreate: role !== "viewer",
      canApprove: role === "owner" || role === "admin",
      requiresApproval,
      needsApproval,
      setRequiresApproval: (v) => setState((st) => (st ? { ...st, requiresApproval: { ...st.requiresApproval, [ws]: v } } : st)),
      getPost: find,
      /** POST /workspaces/:ws/posts */
      createPost: (d) => {
        const now = new Date().toISOString();
        const post: Post = { id: uid(), ws, status: "draft", hashtags: [], comments: [], author: user.name, createdAt: now, updatedAt: now, ...d };
        setState((st) => (st ? { ...st, posts: [post, ...st.posts] } : st));
        return post;
      },
      /** PATCH /posts/:id */
      updatePost: (id, patch) => mutate(id, () => patch),
      /** DELETE /posts/:id */
      deletePost: (id) => setState((st) => (st ? { ...st, posts: st.posts.filter((p) => p.id !== id) } : st)),
      /** POST /posts/:id/schedule — UC-02 steps 8–9 */
      schedulePost: (id, platforms, iso) => {
        const status: PostStatus = needsApproval ? "pending" : "scheduled";
        mutate(id, () => ({ platforms, scheduledAt: iso, status, errorCode: undefined }));
        return status;
      },
      /** POST /posts/:id/approve */
      approvePost: (id) => {
        mutate(id, () => ({ status: "scheduled" }));
        notifyAuthor(id, "n.post.approved", "success", "check");
      },
      /** POST /posts/:id/reject — alt. flow 9a: back to the writer with comments */
      rejectPost: (id, comment) => {
        mutate(id, (p) => ({ status: "draft", comments: [...p.comments, { author: user.name, text: comment, at: new Date().toISOString() }] }));
        notifyAuthor(id, "n.post.rejected", "warning", "comment");
      },
      /** POST /posts/:id/retry — FR-B06 */
      retryPost: (id) => mutate(id, () => ({ status: "scheduled", errorCode: undefined, scheduledAt: new Date(Date.now() + 5 * 60000).toISOString() })),
      moveToDraft: (id) => mutate(id, () => ({ status: "draft" })),
      /** done by the server inside POST /ai/generate (alt. flow 3a) */
      spendCredit: () => {
        if (state.aiCredits <= 0) return false;
        setState((st) => (st ? { ...st, aiCredits: st.aiCredits - 1 } : st));
        return true;
      },
    };
  }, [state, ws, role, user.name, actions, mutate]);

  if (!value) return <div className="boot" aria-busy="true" />;
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useContent(): ContentValue {
  const v = useContext(Ctx);
  if (!v) throw new Error("useContent must be used inside <ContentProvider>");
  return v;
}
