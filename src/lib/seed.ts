/**
 * Builds the demo state from src/mock/data.json — the one shared mock file (Design System §05).
 * Fields ending in "Ago" ("40m", "3h", "12d") become timestamps relative to now.
 */
import data from "@/mock/data.json";
import type { Connection, IconName, Invoice, Member, Notif, Plan, Platform, Role, State, Tone, UserType, Workspace } from "./types";

const UNIT: Record<string, number> = { m: 60_000, h: 3_600_000, d: 86_400_000 };
/** "3h" → milliseconds */
export function duration(s: string) {
  const m = /^(\d+)([mhd])$/.exec(s);
  return m ? Number(m[1]) * UNIT[m[2]] : 0;
}
const ago = (s: string) => Date.now() - duration(s);

export const DEMO = { email: data.demo.email, password: data.demo.password, code: data.demo.mfaCode } as const;

export function seed(): State {
  const u = data.user;
  const workspaces: Workspace[] = data.workspaces.map((w) => ({
    id: w.id, name: w.name, personal: "personal" in w ? Boolean(w.personal) : undefined,
    lang: w.lang as Workspace["lang"], c1: w.c1, c2: w.c2, logo: null, created: ago(w.createdAgo),
  }));
  const accounts: State["accounts"] = {};
  for (const [wsId, conns] of Object.entries(data.connections)) {
    accounts[wsId] = {};
    for (const [p, c] of Object.entries(conns as Record<string, { handle: string; sinceAgo: string; lastSyncAgo: string }>)) {
      accounts[wsId][p as Platform] = { handle: c.handle, since: ago(c.sinceAgo), lastSync: ago(c.lastSyncAgo) } satisfies Connection;
    }
  }
  const members: Member[] = data.members.map((m) => ({
    id: m.id, name: m.name, email: m.email, role: m.role as Role,
    ws: m.ws === "all" ? "all" : (m.ws as string[]), status: m.status as Member["status"],
    invitedAt: "invitedAgo" in m && m.invitedAgo ? ago(m.invitedAgo) : undefined,
    me: "me" in m ? Boolean(m.me) : undefined,
  }));
  const invoices: Invoice[] = data.invoices.map((v) => ({ no: v.no, date: ago(v.dateAgo), plan: v.plan as Plan, sub: v.sub }));
  const notifications: Notif[] = data.notifications.map((n) => ({
    id: n.id, k: n.k, v: n.v as unknown as Notif["v"], t: ago(n.ago), read: n.read, kind: n.kind as Tone, icon: n.icon as IconName,
  }));

  return {
    v: 3,
    lang: "ar",
    session: false,
    auth: { attempts: 0, lockUntil: 0 },
    pendingSignup: null,
    user: {
      name: u.name, email: u.email, password: u.password, type: u.type as UserType, lang: "ar",
      calendar: u.calendar as State["user"]["calendar"], verified: u.verified, mfa: u.mfa, mfaSecret: u.mfaSecret,
      recovery: [...u.recovery], exportReq: null, deleteReq: null,
    },
    plan: data.subscription.plan as Plan,
    renewsAt: Date.now() + duration(data.subscription.renewsIn),
    pm: { ...data.subscription.paymentMethod },
    currentWs: data.currentWorkspace,
    workspaces, accounts, members, invoices, notifications,
  };
}
