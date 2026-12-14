"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { SETTINGS_ROUTES } from "@/lib/constants";
import { useStore } from "@/lib/store";
import { Icon } from "./Icon";

/** Page title + tabs shared by the five Settings screens (4–8). */
export function SettingsHeader({ route, sub, actions }: { route: (typeof SETTINGS_ROUTES)[number]; sub: ReactNode; actions?: ReactNode }) {
  const { t } = useStore();
  const pathname = usePathname();
  return (
    <>
      <div className="page-head">
        <div>
          <div className="crumb caption">{t("nav.settings")} <Icon name="chevRight" className="icon-dir" small /> {t(`nav.${route}`)}</div>
          <h1 className="h1">{t(`nav.${route}`)}</h1>
          <p className="body">{sub}</p>
        </div>
        {actions && <div className="row">{actions}</div>}
      </div>
      <nav className="tabs" aria-label={t("nav.settings")}>
        {SETTINGS_ROUTES.map((k) => {
          const href = `/settings/${k}`;
          return <Link key={k} href={href} className="label" aria-current={pathname === href ? "page" : undefined}>{t(`nav.${k}`)}</Link>;
        })}
      </nav>
    </>
  );
}
