"use client";

import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useMemo, useState } from "react";
import { Alert } from "@/components/Alert";
import { Button } from "@/components/Button";
import { Icon } from "@/components/Icon";
import { PlatformChip } from "@/components/PlatformChip";
import { StatusBadge } from "@/components/StatusBadge";
import { useToast } from "@/components/Toast";
import { useTitle } from "@/components/useTitle";
import { ContentTabs } from "@/features/content/ContentTabs";
import { PostDetailModal } from "@/features/content/PostDetailModal";
import { useContent } from "@/lib/content/store";
import { formatDateTime } from "@/lib/content/time";
import type { Post, PostStatus } from "@/lib/content/types";
import { useStore } from "@/lib/store";

type Filter = "all" | PostStatus;
const FILTERS: Filter[] = ["all", "draft", "pending", "scheduled", "published", "failed"];

export default function PostsPage() {
  return (
    <Suspense>
      <Posts />
    </Suspense>
  );
}

/** Posts & drafts — every post of the client workspace and where it is; failures handled per UC-02 (FR-B06). Owner: Mays. */
function Posts() {
  const { t, lang, s } = useStore();
  const toast = useToast();
  const c = useContent();
  const params = useSearchParams();
  useTitle(t("posts.title"));
  const [filter, setFilter] = useState<Filter>("all");
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState<{ id: string; schedule?: boolean } | null>(null);

  useEffect(() => {
    const st = params.get("status") as Filter | null;
    if (st && FILTERS.includes(st)) setFilter(st);
    const q = params.get("q");
    if (q !== null) setQuery(q);
  }, [params]);

  const counts = useMemo(() => {
    const m: Record<string, number> = { all: c.posts.length };
    for (const p of c.posts) m[p.status] = (m[p.status] ?? 0) + 1;
    return m;
  }, [c.posts]);

  const list = useMemo(() => {
    const q = query.trim().toLowerCase();
    return c.posts
      .filter((p) => filter === "all" || p.status === filter)
      .filter((p) => !q || p.caption.toLowerCase().includes(q) || p.hashtags.some((h) => h.toLowerCase().includes(q)))
      .sort(order);
  }, [c.posts, filter, query]);

  const failed = counts.failed ?? 0;

  const actions = (p: Post) => {
    if (!c.canCreate) return null;
    if (p.status === "draft")
      return (
        <Button variant="primary" icon="calendar" onClick={() => setOpen({ id: p.id, schedule: true })}>
          {t("studio.schedule")}
        </Button>
      );
    if (p.status === "scheduled") return <Button onClick={() => setOpen({ id: p.id, schedule: true })}>{t("posts.reschedule")}</Button>;
    if (p.status === "failed") {
      // UC-02 alt. flows: 11b Snapchat not approved → export and post manually · 8a token expired → reconnect · 11a → retry
      if (p.errorCode === "snapchat_not_approved")
        return (
          <Button
            icon="copy"
            onClick={() => {
              navigator.clipboard?.writeText([p.caption, ...p.hashtags].join(" ")).catch(() => {});
              toast(t("posts.exported"));
            }}
          >
            {t("posts.export")}
          </Button>
        );
      return (
        <>
          {p.errorCode === "token_expired" && (
            <Button variant="ghost" icon="link" href="/settings/accounts">
              {t("posts.reconnect")}
            </Button>
          )}
          <Button
            icon="refresh"
            onClick={() => {
              c.retryPost(p.id);
              toast(t("posts.retried"));
            }}
          >
            {t("c.retry")}
          </Button>
        </>
      );
    }
    return (
      <Button variant="ghost" onClick={() => setOpen({ id: p.id })}>
        {t("posts.view")}
      </Button>
    );
  };

  return (
    <>
      <ContentTabs />
      <div className="page-head">
        <div>
          <h1 className="h1">{t("posts.title")}</h1>
          <p className="body">{t("posts.subtitle")}</p>
        </div>
        {c.canCreate && (
          <Button variant="primary" icon="sparkles" href="/studio">
            {t("calendar.newPost")}
          </Button>
        )}
      </div>

      {failed > 0 && filter !== "failed" && (
        <Alert tone="danger" icon="alert" className="mb-4" actions={<Button onClick={() => setFilter("failed")}>{t("posts.view")}</Button>}>
          {t("posts.failedBanner", { n: failed })}
        </Alert>
      )}

      <div className="card">
        <div className="posts-toolbar">
          <div className="filter-tabs" role="tablist" aria-label={t("posts.title")}>
            {FILTERS.map((f) => (
              <button key={f} type="button" role="tab" aria-selected={filter === f} className="pill label" onClick={() => setFilter(f)}>
                {f === "all" ? t("posts.all") : t(`status.${f}`)}
                <span className="pill-count caption">{counts[f] ?? 0}</span>
              </button>
            ))}
          </div>
          <label className="search-box">
            <Icon name="search" small />
            <input className="body" type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder={t("posts.search")} aria-label={t("posts.search")} dir="auto" />
          </label>
        </div>

        {list.length === 0 ? (
          <div className="empty-small body">{t("posts.empty")}</div>
        ) : (
          <ul className="post-list">
            {list.map((p) => (
              <li key={p.id} className="post-row">
                <button type="button" className="post-main" onClick={() => setOpen({ id: p.id })}>
                  <span className="post-caption body" dir="auto">
                    {p.caption}
                  </span>
                  <span className="post-meta caption muted">
                    <span className="pf-stack">
                      {p.platforms.map((pl) => (
                        <PlatformChip key={pl} p={pl} showName={false} small />
                      ))}
                    </span>
                    <span>{p.scheduledAt ? formatDateTime(p.scheduledAt, lang, s.user.calendar) : t("posts.notScheduled")}</span>
                    <span>{t("posts.by", { name: p.author })}</span>
                    {p.status === "published" && p.reach !== undefined && <span className="reach">{t("posts.reach", { n: p.reach.toLocaleString("en") })}</span>}
                    {p.comments.length > 0 && (
                      <span className="row">
                        <Icon name="comment" small /> {p.comments.length}
                      </span>
                    )}
                  </span>
                  {p.status === "failed" && p.errorCode && (
                    <span className="post-error caption">
                      <Icon name="alert" small /> {t(`error.${p.errorCode}`)}
                    </span>
                  )}
                </button>
                <StatusBadge status={p.status} />
                <div className="post-actions">{actions(p)}</div>
              </li>
            ))}
          </ul>
        )}
      </div>

      {open && <PostDetailModal postId={open.id} startScheduling={open.schedule} onClose={() => setOpen(null)} />}
    </>
  );
}

/** Failed first, then waiting for approval, upcoming, drafts, and published newest first. */
function order(a: Post, b: Post) {
  const rank: Record<PostStatus, number> = { failed: 0, pending: 1, scheduled: 2, draft: 3, published: 4 };
  if (rank[a.status] !== rank[b.status]) return rank[a.status] - rank[b.status];
  if (a.status === "published") return (b.scheduledAt ?? "").localeCompare(a.scheduledAt ?? "");
  return (a.scheduledAt ?? a.updatedAt).localeCompare(b.scheduledAt ?? b.updatedAt);
}
