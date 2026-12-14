"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { canManage, connectedCount, currentWs, getWs, unreadCount, visibleWs } from "@/lib/selectors";
import { useStore } from "@/lib/store";
import { Avatar, WorkspaceLogo } from "./Avatar";
import { Icon } from "./Icon";
import { LanguageToggle } from "./LanguageToggle";
import { SidebarNav } from "./SidebarNav";
import { useToast } from "./Toast";
import { useNotifText } from "./useNotifText";

/**
 * App Shell — Design System §03 (owner: Reman). The frame around every signed-in page.
 * Sidebar 232px · top bar 64px with the workspace switcher (FR-A03), language toggle (NFR-07),
 * notifications and avatar · page padding 24px · content max 1280px.
 */
export function AppShell({ children, onNewClient }: { children: ReactNode; onNewClient: () => void }) {
  const { s, t, fmt, actions } = useStore();
  const pathname = usePathname();
  const router = useRouter();
  const toast = useToast();
  const [dd, setDd] = useState<null | "ws" | "notif" | "user">(null);
  const barRef = useRef<HTMLElement>(null);
  const ws = currentWs(s);
  const u = s.user;
  const unread = unreadCount(s);

  useEffect(() => { setDd(null); }, [pathname]);
  useEffect(() => {
    const onDown = (e: MouseEvent) => { if (barRef.current && !barRef.current.contains(e.target as Node)) setDd(null); };
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setDd(null); };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => { document.removeEventListener("mousedown", onDown); document.removeEventListener("keydown", onKey); };
  }, []);

  /** FR-A03: switch client without logging out, in under 2 s. */
  const switchWs = (id: string) => {
    const target = getWs(s, id);
    if (!target) return;
    const t0 = performance.now();
    actions.switchWorkspace(id);
    setDd(null);
    requestAnimationFrame(() => toast(`${t("ws.switched", { name: target.name })} · ${Math.round(performance.now() - t0)} ms`));
  };

  const notifText = useNotifText();

  return (
    <div className="app">
      <SidebarNav />
      <div className="main">
        <header className="topbar" ref={barRef}>
          {/* Workspace switcher — FR-A03 */}
          <div className="dropdown-anchor ws-anchor">
            <button type="button" className="ws-switch label" onClick={() => setDd(dd === "ws" ? null : "ws")} aria-haspopup="menu" aria-expanded={dd === "ws"} title={t("top.switchTo")}>
              <WorkspaceLogo ws={ws} size="sm" />
              <span className="ws-prefix">{ws.personal ? t("top.workspace") : t("top.client")}:</span>
              <span className="ws-name" dir="auto">{ws.name}</span>
              <Icon name="chevDown" small />
            </button>
            {dd === "ws" && (
              <div className="dropdown" role="menu">
                <div className="dd-title caption">{t("top.switchTo")}</div>
                {visibleWs(s).map((w) => (
                  <button type="button" key={w.id} className="dd-item" role="menuitemradio" aria-checked={w.id === ws.id} onClick={() => switchWs(w.id)}>
                    <WorkspaceLogo ws={w} />
                    <span className="grow"><span className="label">{w.name}</span><span className="dd-sub caption">{w.personal ? t("ws.personal") : t("ws.connections", { n: connectedCount(s, w.id) })}</span></span>
                    {w.id === ws.id && <Icon name="check" className="tick" />}
                  </button>
                ))}
                <div className="dd-sep" />
                {canManage(s) && (
                  <button type="button" className="dd-item label" role="menuitem" onClick={() => { setDd(null); onNewClient(); }}>
                    <Icon name="plus" /><span className="grow">{t("top.newClient")}</span>
                  </button>
                )}
                <Link className="dd-item label" href="/settings/workspaces" role="menuitem"><Icon name="briefcase" /><span className="grow">{t("top.manage")}</span></Link>
              </div>
            )}
          </div>

          {/* Search, as in the presentation mockup (slide 5) — opens Content › Posts & drafts */}
          <form className="top-search" role="search" onSubmit={(e) => { e.preventDefault(); const q = new FormData(e.currentTarget).get("q"); router.push(`/posts?q=${encodeURIComponent(String(q ?? ""))}`); }}>
            <Icon name="search" small />
            <input name="q" type="search" className="body" placeholder={t("top.search")} aria-label={t("top.search")} dir="auto" />
          </form>

          <span className="spacer" />
          <LanguageToggle />

          {/* Notifications */}
          <div className="dropdown-anchor">
            <button type="button" className="icon-btn" onClick={() => setDd(dd === "notif" ? null : "notif")} aria-label={t("top.notifs")} aria-haspopup="true" aria-expanded={dd === "notif"}>
              <Icon name="bell" />
              {unread > 0 && <span className="count caption">{unread}</span>}
            </button>
            {dd === "notif" && (
              <div className="dropdown end wide">
                <div className="dd-head">
                  <span className="h2">{t("top.notifs")}</span>
                  {unread > 0 && <button type="button" className="link-btn caption" onClick={() => actions.markAllRead()}>{t("top.markAll")}</button>}
                </div>
                <div className="notif-list">
                  {s.notifications.length === 0 && <div className="empty-small body">{t("top.noNotifs")}</div>}
                  {s.notifications.map((n) => (
                    <button type="button" key={n.id} className={`notif ${n.read ? "" : "unread"}`} onClick={() => actions.markRead(n.id)}>
                      <span className={`n-ic tone-${n.kind}`}><Icon name={n.icon} small /></span>
                      <span className="grow"><p className="body">{notifText(n)}</p><time className="caption">{fmt.rel(n.t)}</time></span>
                      {!n.read && <span className="unread-dot" />}
                    </button>
                  ))}
                </div>
                <div className="dd-sep" />
                <Link className="dd-item label dd-all" href="/notifications">{t("top.allNotifs")}<Icon name="chevRight" className="icon-dir" small /></Link>
              </div>
            )}
          </div>

          {/* Account menu */}
          <div className="dropdown-anchor">
            <button type="button" className="icon-btn" onClick={() => setDd(dd === "user" ? null : "user")} aria-label={t("top.account")} aria-haspopup="menu" aria-expanded={dd === "user"}>
              <Avatar name={u.name} email={u.email} self />
            </button>
            {dd === "user" && (
              <div className="dropdown end" role="menu">
                <div className="dd-item static"><Avatar name={u.name} email={u.email} self /><span className="grow"><span className="label">{u.name}</span><span className="dd-sub caption ltr">{u.email}</span></span></div>
                <div className="dd-sep" />
                <Link className="dd-item label" href="/settings/profile" role="menuitem"><Icon name="user" /><span className="grow">{t("nav.profile")}</span></Link>
                <Link className="dd-item label" href="/settings/billing" role="menuitem"><Icon name="card" /><span className="grow">{t("nav.billing")}</span></Link>
                <div className="dd-sep" />
                <button type="button" className="dd-item danger label" role="menuitem" onClick={() => { actions.logout(); toast(t("top.loggedOut")); router.replace("/login"); }}>
                  <Icon name="logout" className="icon-dir" /><span className="grow">{t("top.logout")}</span>
                </button>
              </div>
            )}
          </div>
        </header>
        <main className="content" id="page">{children}</main>
      </div>
    </div>
  );
}
