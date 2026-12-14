import Link from "next/link";
import type { ButtonHTMLAttributes, ReactNode } from "react";
import type { IconName } from "@/lib/icons";
import { Icon } from "./Icon";

/**
 * Button — Design System §04 (owner: Mays).
 * primary = the one main action of the view · secondary = default ·
 * ghost = low emphasis inside cards · danger = destructive, always confirm.
 * Labels are verbs. Height = --control-height.
 */
type Variant = "primary" | "secondary" | "ghost" | "danger";
type Props = Omit<ButtonHTMLAttributes<HTMLButtonElement>, "children"> & {
  variant?: Variant;
  icon?: IconName;
  /** flip the icon in RTL (arrows, send) */
  iconDir?: boolean;
  href?: string;
  block?: boolean;
  /** ghost button with danger colour (e.g. a trash icon in a table row) */
  dangerGhost?: boolean;
  loading?: boolean;
  children?: ReactNode;
};

export function Button({ variant = "secondary", icon, iconDir, href, block, dangerGhost, loading, children, className, type = "button", ...rest }: Props) {
  const cls = [
    "btn", `btn-${variant}`, "label",
    block ? "btn-block" : "", dangerGhost ? "tone-danger" : "", !children ? "btn-icon" : "", className ?? "",
  ].join(" ");
  const content = (
    <>
      {loading ? <span className={`spinner ${variant === "primary" || variant === "danger" ? "on-primary" : ""}`} /> : icon && <Icon name={icon} className={iconDir ? "icon-dir" : ""} />}
      {children}
    </>
  );
  if (href) return <Link href={href} className={cls}>{content}</Link>;
  return <button type={type} className={cls} {...rest}>{content}</button>;
}
