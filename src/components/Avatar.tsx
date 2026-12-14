import { initials } from "@/lib/format";
import type { Workspace } from "@/lib/types";

/** Avatar colours come from token pairs (navy text on mint/sky — never white on mint). */
function avatarClass(seed: string) {
  let h = 0;
  for (const ch of seed) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return `av-${h % 6}`;
}

/** Round avatar with initials. `self` = the signed-in user (always purple, as in the App Shell mockup). */
export function Avatar({ name, email, large, self }: { name: string; email: string; large?: boolean; self?: boolean }) {
  return (
    <span className={`avatar ${large ? "lg h2" : "caption"} ${self ? "av-0" : avatarClass(email || name)}`} aria-hidden="true">
      {initials(name, email)}
    </span>
  );
}

/** Light client colours (e.g. yellow) get navy text, dark ones white — keeps contrast readable. */
function isLight(hex: string) {
  const m = /^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(hex);
  if (!m) return false;
  const [r, g, b] = [m[1], m[2], m[3]].map((x) => parseInt(x, 16) / 255);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.6;
}

/** Client workspace logo — the client's uploaded logo, or initials on the client's own brand colour (user data). */
export function WorkspaceLogo({ ws, size }: { ws: Pick<Workspace, "name" | "c1" | "logo">; size?: "sm" | "lg" }) {
  const cls = `ws-logo ${size ?? ""} ${size === "lg" ? "h2" : "caption"}`;
  if (ws.logo) return <span className={cls}><img src={ws.logo} alt="" /></span>;
  return <span className={cls} style={{ background: ws.c1, color: isLight(ws.c1) ? "var(--ink)" : "var(--on-primary)" }} aria-hidden="true">{initials(ws.name)}</span>;
}
