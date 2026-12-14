import { INVITE_MS, PLATFORMS } from "./constants";
import type { Member, State, Workspace } from "./types";

export const isAgency = (s: State) => s.plan === "agency";
export const personalWs = (s: State): Workspace => s.workspaces.find((w) => w.personal) ?? s.workspaces[0];
/** Client workspaces exist only on the Agency plan (Table 4). */
export const visibleWs = (s: State) => (isAgency(s) ? s.workspaces : s.workspaces.filter((w) => w.personal));
export function currentWs(s: State): Workspace {
  const ws = s.workspaces.find((w) => w.id === s.currentWs);
  if (!ws || (!isAgency(s) && !ws.personal)) return personalWs(s);
  return ws;
}
export const getWs = (s: State, id: string) => s.workspaces.find((w) => w.id === id);
export const me = (s: State): Member => s.members.find((m) => m.me) ?? s.members[0];
/** FR-A04 / UC-01 preconditions: only Owner or Admin may change account-level settings. */
export const canManage = (s: State) => ["owner", "admin"].includes(me(s).role);
export const connectedCount = (s: State, wsId: string) => PLATFORMS.filter((p) => s.accounts[wsId]?.[p]).length;
export const isExpired = (m: Member) => m.status === "pending" && Date.now() - (m.invitedAt ?? 0) > INVITE_MS;
export const unreadCount = (s: State) => s.notifications.filter((n) => !n.read).length;
