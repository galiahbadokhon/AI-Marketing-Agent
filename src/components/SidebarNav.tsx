"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { IconName } from "@/lib/icons";
import { useStore } from "@/lib/store";
import { Icon } from "./Icon";
import { Logo } from "./Logo";

/**
 * SidebarNav — Design System §04 (owner: Reman).
 * Logo, Dashboard, Content, Analytics, Reports, and Settings at the bottom — as in the
 * presentation mockup (slide 5). "Content" opens Module B: Studio · Calendar · Posts · Approvals.
 * Navy background, sky text, active item = purple pill. Below 768px it becomes a bottom tab bar.
 */
const CONTENT_ROUTES = ["/studio", "/calendar", "/posts", "/approvals"];
const ITEMS: { href: string; key: string; icon: IconName; match?: string[] }[] = [
  { href: "/dashboard", key: "dashboard", icon: "grid" },
  { href: "/studio", key: "content", icon: "sparkles", match: CONTENT_ROUTES },
  { href: "/analytics", key: "analytics", icon: "chart" },
  { href: "/reports", key: "reports", icon: "file" },
];

export function SidebarNav() {
  const { t } = useStore();
  const pathname = usePathname();
  const link = (href: string, key: string, icon: IconName, active: boolean) => (
    <Link key={key} href={href} aria-current={active ? "page" : undefined} className="label">
      <Icon name={icon} />
      <span className="nav-text">{t(`nav.${key}`)}</span>
    </Link>
  );
  return (
    <aside className="sidebar">
      <Logo href="/dashboard" />
      <nav className="side-nav" aria-label={t("nav.primary")}>
        {ITEMS.map((i) => link(i.href, i.key, i.icon, (i.match ?? [i.href]).some((m) => pathname === m || pathname.startsWith(m + "/"))))}
        <div className="nav-bottom">{link("/settings/profile", "settings", "settings", pathname.startsWith("/settings"))}</div>
      </nav>
    </aside>
  );
}
