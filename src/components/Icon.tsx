import { ICONS, type IconName } from "@/lib/icons";

/** Stroke icon. Add className="icon-dir" to arrows/chevrons so they flip in RTL. */
export function Icon({ name, className, small }: { name: IconName; className?: string; small?: boolean }) {
  return <svg className={`ic ${small ? "sm" : ""} ${className ?? ""}`} viewBox="0 0 24 24" aria-hidden="true" dangerouslySetInnerHTML={{ __html: ICONS[name] }} />;
}
