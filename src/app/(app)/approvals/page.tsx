"use client";

import { useState } from "react";
import { Alert } from "@/components/Alert";
import { Avatar } from "@/components/Avatar";
import { Button } from "@/components/Button";
import { Icon } from "@/components/Icon";
import { PlatformChip } from "@/components/PlatformChip";
import { TextField } from "@/components/TextField";
import { useToast } from "@/components/Toast";
import { useTitle } from "@/components/useTitle";
import { ContentTabs } from "@/features/content/ContentTabs";
import { useContent } from "@/lib/content/store";
import { formatDateTime, relativeFromNow } from "@/lib/content/time";
import type { Post } from "@/lib/content/types";
import { isAgency } from "@/lib/selectors";
import { useStore } from "@/lib/store";

/**
 * Approvals — UC-02 step 9 ("Approve Post" extension) and alt. flow 9a (reject with comments).
 * Who may approve comes from the real roles on Settings › Team (FR-A04). Owner: Mays.
 */
export default function ApprovalsPage() {
  const { t, s } = useStore();
  const c = useContent();
  useTitle(t("approvals.title"));
  const pending = c.posts.filter((p) => p.status === "pending").sort((a, b) => (a.scheduledAt ?? "").localeCompare(b.scheduledAt ?? ""));

  return (
    <>
      <ContentTabs />
      <div className="page-head">
        <div>
          <h1 className="h1">{t("approvals.title")}</h1>
          <p className="body">{t("approvals.subtitle")}</p>
        </div>
      </div>

      {isAgency(s) && c.canApprove && (
        <div className="card card-pad mb-4">
          <label className="check">
            <input type="checkbox" checked={c.requiresApproval} onChange={(e) => c.setRequiresApproval(e.target.checked)} />
            <span className="label ink">{t("approvals.require")}</span>
          </label>
        </div>
      )}
      {isAgency(s) && !c.requiresApproval && (
        <Alert tone="info" icon="info" className="mb-4">
          {t("approvals.off")}
        </Alert>
      )}
      {!isAgency(s) && (
        <Alert tone="info" icon="users" className="mb-4" actions={<Button href="/settings/billing">{t("approvals.seePlans")}</Button>}>
          {t("approvals.planNote")}
        </Alert>
      )}
      {c.needsApproval && (
        <Alert tone="info" icon="info" className="mb-4">
          {t("approvals.editorNote")}
        </Alert>
      )}
      {!c.canApprove && !c.needsApproval && (
        <Alert tone="warning" icon="lock" className="mb-4">
          {t("approvals.noPermission")}
        </Alert>
      )}

      {pending.length === 0 ? (
        <div className="card studio-empty">
          <div className="big-icon tone-success">
            <Icon name="checkCircle" />
          </div>
          <h2 className="h2">{t("approvals.empty")}</h2>
          <p className="body muted">{t("approvals.emptyText")}</p>
        </div>
      ) : (
        <div className="approval-list">
          {pending.map((p) => (
            <ApprovalCard key={p.id} post={p} />
          ))}
        </div>
      )}
    </>
  );
}

function ApprovalCard({ post }: { post: Post }) {
  const { t, lang, s } = useStore();
  const toast = useToast();
  const c = useContent();
  const [rejecting, setRejecting] = useState(false);
  const [reason, setReason] = useState("");
  const [tried, setTried] = useState(false);

  return (
    <article className="card approval">
      <header className="row">
        <Avatar name={post.author} email="" />
        <div className="grow">
          <div className="label">{t("approvals.submittedBy", { name: post.author })}</div>
          <div className="caption muted">{relativeFromNow(post.updatedAt, lang)}</div>
        </div>
        <span className="pf-stack">
          {post.platforms.map((pl) => (
            <PlatformChip key={pl} p={pl} showName={false} small />
          ))}
        </span>
      </header>

      <p className="approval-caption body" dir="auto">
        {post.caption}
      </p>
      {post.hashtags.length > 0 && (
        <div className="tags">
          {post.hashtags.map((h) => (
            <span key={h} className="tag caption" dir="auto">
              {h}
            </span>
          ))}
        </div>
      )}
      {post.scheduledAt && (
        <div className="caption muted row">
          <Icon name="clock" small /> {t("post.scheduledFor")}: <b className="ink">{formatDateTime(post.scheduledAt, lang, s.user.calendar)}</b>
        </div>
      )}

      {rejecting ? (
        <div className="stack">
          <TextField
            id={`reason-${post.id}`}
            label={t("approvals.reason")}
            value={reason}
            onChange={setReason}
            placeholder={t("approvals.reasonPlaceholder")}
            error={tried && !reason.trim() ? "approvals.reasonRequired" : undefined}
            multiline
            rows={2}
          />
          <div className="approval-actions">
            <Button onClick={() => setRejecting(false)}>{t("c.cancel")}</Button>
            <Button
              variant="danger"
              icon="send"
              iconDir
              onClick={() => {
                setTried(true);
                if (!reason.trim()) return;
                c.rejectPost(post.id, reason.trim());
                toast(t("approvals.rejected"));
              }}
            >
              {t("approvals.confirmReject")}
            </Button>
          </div>
        </div>
      ) : (
        <div className="approval-actions">
          <Button icon="x" onClick={() => setRejecting(true)} disabled={!c.canApprove}>
            {t("approvals.reject")}
          </Button>
          <Button
            variant="primary"
            icon="check"
            disabled={!c.canApprove}
            onClick={() => {
              c.approvePost(post.id);
              toast(t("approvals.approved"));
            }}
          >
            {t("approvals.approve")}
          </Button>
        </div>
      )}
    </article>
  );
}
