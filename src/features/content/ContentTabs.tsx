"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useContent } from "@/lib/content/store";
import { useStore } from "@/lib/store";

/** Tabs inside "Content" (presentation slide 5): AI Studio · Calendar · Posts & drafts · Approvals. Owner: Mays. */
const TABS = [
  { href: "/studio", key: "content.studio" },
  { href: "/calendar", key: "content.calendar" },
  { href: "/posts", key: "content.posts" },
  { href: "/approvals", key: "content.approvals" },
];

export function ContentTabs() {
  const { t } = useStore();
  const { posts } = useContent();
  const pathname = usePathname();
  const pending = posts.filter((p) => p.status === "pending").length;
  return (
    <nav className="tabs label" aria-label={t("nav.content")}>
      {TABS.map((tab) => (
        <Link key={tab.href} href={tab.href} aria-current={pathname === tab.href ? "page" : undefined}>
          {t(tab.key)}
          {tab.href === "/approvals" && pending > 0 && <span className="tab-count caption">{pending}</span>}
        </Link>
      ))}
    </nav>
  );
}
