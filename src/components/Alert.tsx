import type { ReactNode } from "react";
import type { IconName } from "@/lib/icons";
import type { Tone } from "@/lib/types";
import { Icon } from "./Icon";

/** Inline message box in one of the status colour pairs. */
export function Alert({ tone = "info", icon = "info", title, children, actions, className }: { tone?: Tone; icon?: IconName; title?: ReactNode; children?: ReactNode; actions?: ReactNode; className?: string }) {
  return (
    <div className={`alert body tone-${tone} ${className ?? ""}`} role={tone === "danger" ? "alert" : undefined}>
      <Icon name={icon} />
      <div className="grow">
        {title && <span className="alert-title">{title}</span>}
        {children}
        {actions && <div className="alert-actions">{actions}</div>}
      </div>
    </div>
  );
}
