"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/Button";
import { Card } from "@/components/Card";
import { Icon } from "@/components/Icon";
import { notifHref, useNotifText } from "@/components/useNotifText";
import { useTitle } from "@/components/useTitle";
import { unreadCount } from "@/lib/selectors";
import { useStore } from "@/lib/store";

/**
 * Screen 16 · Notifications — the full list behind the bell in the top bar.
 * One feed for every module: metric drops (FR-C05), reports (UC-04), publish failures (FR-B06),
 * approvals, team invites and syncs (Module A). Opening one marks it read and goes to its page.
 */
export default function NotificationsPage() {
  const { s, t, fmt, actions } = useStore();
  const router = useRouter();
  const text = useNotifText();
  const [filter, setFilter] = useState<"all" | "unread">("all");
  useTitle(t("top.notifs"));
  const unread = unreadCount(s);
  const list = s.notifications.filter((n) => filter === "all" || !n.read);

  return (
    <>
      <div className="page-head">
        <div>
          <h1 className="h1">{t("top.notifs")}</h1>
          <p className="body">{unread ? t("notifs.unread", { n: unread }) : t("top.noNotifs")}</p>
        </div>
        {unread > 0 && <Button icon="check" onClick={() => actions.markAllRead()}>{t("top.markAll")}</Button>}
      </div>

      <div className="filter-tabs mb-4" role="tablist" aria-label={t("top.notifs")}>
        {(["all", "unread"] as const).map((f) => (
          <button key={f} type="button" role="tab" aria-selected={filter === f} className="pill label" onClick={() => setFilter(f)}>
            {t(`notifs.${f}`)}
            <span className="pill-count caption">{f === "all" ? s.notifications.length : unread}</span>
          </button>
        ))}
      </div>

      <Card flush>
        {list.length === 0 ? (
          <div className="empty-small body">{t("top.noNotifs")}</div>
        ) : (
          <ul className="notif-page">
            {list.map((n) => (
              <li key={n.id}>
                <button type="button" className={`notif-row ${n.read ? "" : "unread"}`} onClick={() => { actions.markRead(n.id); router.push(notifHref(n)); }}>
                  <span className={`n-ic tone-${n.kind}`}><Icon name={n.icon} /></span>
                  <span className="grow">
                    <span className="body n-text">{text(n)}</span>
                    <time className="caption muted">{fmt.rel(n.t)}</time>
                  </span>
                  {!n.read && <span className="unread-dot" aria-label={t("notifs.new")} />}
                  <Icon name="chevRight" className="icon-dir muted" small />
                </button>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </>
  );
}
