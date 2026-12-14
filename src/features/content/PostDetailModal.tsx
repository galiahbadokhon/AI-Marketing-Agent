"use client";

import { useState } from "react";
import { Alert } from "@/components/Alert";
import { Button } from "@/components/Button";
import { Icon } from "@/components/Icon";
import { Modal } from "@/components/Modal";
import { PlatformChip } from "@/components/PlatformChip";
import { StatusBadge } from "@/components/StatusBadge";
import { TextField } from "@/components/TextField";
import { useToast } from "@/components/Toast";
import { useContent } from "@/lib/content/store";
import { formatDateTime, relativeFromNow } from "@/lib/content/time";
import type { Platform } from "@/lib/content/types";
import { useStore } from "@/lib/store";
import { ScheduleModal } from "./ScheduleModal";

/** Post details: edit, schedule / reschedule, move to drafts, retry (FR-B06), delete. Used by Calendar and Posts. Owner: Mays. */
export function PostDetailModal({ postId, onClose, startScheduling = false }: { postId: string; onClose: () => void; startScheduling?: boolean }) {
  const { t, lang, s } = useStore();
  const toast = useToast();
  const c = useContent();
  const post = c.getPost(postId);
  const [caption, setCaption] = useState(post?.caption ?? "");
  const [scheduling, setScheduling] = useState(startScheduling);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const cal = s.user.calendar;

  if (!post) return null;
  const editable = post.status !== "published" && c.canCreate;
  const dirty = caption !== post.caption;

  const onSchedule = (platforms: Platform[], iso: string) => {
    if (dirty) c.updatePost(post.id, { caption });
    const status = c.schedulePost(post.id, platforms, iso);
    toast(status === "pending" ? t("schedule.sent") : t("schedule.scheduled", { when: formatDateTime(iso, lang, cal) }));
    onClose();
  };

  if (scheduling)
    return (
      <ScheduleModal
        caption={caption}
        hashtags={post.hashtags}
        platforms={post.platforms}
        scheduledAt={post.scheduledAt}
        editing={Boolean(post.scheduledAt) && post.status !== "draft"}
        onClose={() => (startScheduling ? onClose() : setScheduling(false))}
        onConfirm={onSchedule}
      />
    );

  return (
    <Modal
      title={t("post.details")}
      onClose={onClose}
      wide
      footer={
        confirmDelete ? (
          <>
            <span className="grow body muted">{t("posts.deleteConfirm")}</span>
            <Button onClick={() => setConfirmDelete(false)}>{t("c.cancel")}</Button>
            <Button
              variant="danger"
              icon="trash"
              onClick={() => {
                c.deletePost(post.id);
                toast(t("posts.deleted"));
                onClose();
              }}
            >
              {t("c.delete")}
            </Button>
          </>
        ) : (
          <>
            {editable && (
              <Button variant="ghost" dangerGhost icon="trash" className="me-auto" onClick={() => setConfirmDelete(true)}>
                {t("c.delete")}
              </Button>
            )}
            {editable && (post.status === "scheduled" || post.status === "pending") && (
              <Button
                onClick={() => {
                  c.moveToDraft(post.id);
                  toast(t("posts.movedToDraft"));
                  onClose();
                }}
              >
                {t("posts.moveToDraft")}
              </Button>
            )}
            {editable && post.status === "failed" && post.errorCode !== "snapchat_not_approved" && (
              <Button
                icon="refresh"
                onClick={() => {
                  c.retryPost(post.id);
                  toast(t("posts.retried"));
                  onClose();
                }}
              >
                {t("c.retry")}
              </Button>
            )}
            {editable && dirty && (
              <Button
                onClick={() => {
                  c.updatePost(post.id, { caption });
                  toast(t("posts.saved"));
                }}
              >
                {t("c.save")}
              </Button>
            )}
            {editable && (
              <Button variant="primary" icon="calendar" onClick={() => setScheduling(true)}>
                {post.scheduledAt && post.status !== "draft" ? t("posts.reschedule") : t("studio.schedule")}
              </Button>
            )}
          </>
        )
      }
    >
      <div className="stack">
        <div className="row">
          <StatusBadge status={post.status} />
          <span className="pf-stack">
            {post.platforms.map((p) => (
              <PlatformChip key={p} p={p} showName={false} small />
            ))}
          </span>
          <span className="caption muted">
            {post.scheduledAt ? `${formatDateTime(post.scheduledAt, lang, cal)} · ${relativeFromNow(post.scheduledAt, lang)}` : t("posts.notScheduled")}
          </span>
        </div>

        {post.status === "failed" && post.errorCode && (
          <Alert tone="danger" icon="alert" title={t("post.error")}>
            {t(`error.${post.errorCode}`)}
          </Alert>
        )}

        {editable ? (
          <TextField id="post-caption" label={t("schedule.caption")} value={caption} onChange={setCaption} multiline rows={5} />
        ) : (
          <div className="caption-preview body" dir="auto">
            {post.caption}
          </div>
        )}

        {post.translation && (
          <div className="field">
            <span className="eyebrow caption">{t("studio.translation")}</span>
            <p className="body muted" dir="ltr">
              {post.translation}
            </p>
          </div>
        )}

        {post.hashtags.length > 0 && (
          <div className="tags">
            {post.hashtags.map((h) => (
              <span key={h} className="tag caption" dir="auto">
                {h}
              </span>
            ))}
          </div>
        )}

        <div className="detail-grid">
          <div>
            <span className="caption muted">{t("post.author")}</span>
            <div className="label">{post.author}</div>
          </div>
          {post.reach !== undefined && (
            <div>
              <span className="caption muted">{t("posts.reach", { n: "" }).trim()}</span>
              <div className="label ltr">{post.reach.toLocaleString("en")}</div>
            </div>
          )}
          {post.score !== undefined && (
            <div>
              <span className="caption muted">{t("studio.score")}</span>
              <div className="label ltr">{post.score}/100</div>
            </div>
          )}
        </div>

        {post.comments.length > 0 && (
          <div className="field">
            <span className="field-label label">{t("post.comments")}</span>
            {post.comments.map((cm, i) => (
              <div key={i} className="comment body">
                <Icon name="comment" small />
                <div>
                  <div dir="auto">{cm.text}</div>
                  <div className="caption muted">
                    {cm.author} · {relativeFromNow(cm.at, lang)}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </Modal>
  );
}
