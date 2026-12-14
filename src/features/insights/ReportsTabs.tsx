"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useReports } from "@/lib/reports/store";
import { currentWs } from "@/lib/selectors";
import { useStore } from "@/lib/store";

/** Tabs inside "Reports" (Module D, owner: Galiah): Generate · History. */
export function ReportsTabs() {
  const { s, t } = useStore();
  const { all } = useReports();
  const pathname = usePathname();
  const n = all.filter((r) => r.ws === currentWs(s).id).length;
  const tabs = [
    { href: "/reports", key: "rep.generate", on: pathname === "/reports" },
    { href: "/reports/history", key: "rep.history", on: pathname !== "/reports" },
  ];
  return (
    <nav className="tabs label" aria-label={t("nav.reports")}>
      {tabs.map((tab) => (
        <Link key={tab.href} href={tab.href} aria-current={tab.on ? "page" : undefined}>
          {t(tab.key)}
          {tab.href === "/reports/history" && n > 0 && <span className="tab-count caption">{n}</span>}
        </Link>
      ))}
    </nav>
  );
}
