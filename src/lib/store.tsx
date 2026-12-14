"use client";

/**
 * Client-side store for Module A.
 *
 * The Final Report's architecture (Fig. 15, Table 22) has the Next.js web app talk
 * to one NestJS REST API. Until that API exists, every action below simulates its
 * endpoint and keeps the result in localStorage. Each action is labelled with the
 * endpoint it will call and the requirement it implements, so the team can swap the
 * body for a fetch() without touching any screen.
 */
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { DAY, LOCK_ATTEMPTS, LOCK_MS, PLAN_PRICE } from "./constants";
import { genRecoveryCodes, makeFmt, withVat, type Fmt } from "./format";
import { translate } from "./i18n";
import { DEMO, seed } from "./seed";
import { cssVar } from "./tokens";
import { personalWs } from "./selectors";
import type { IconName } from "./icons";
import type { Calendar, Lang, Notif, Plan, Platform, Role, State, Tone, UserType } from "./types";

const STORE_KEY = "tempo.web.v4"; // v4: merged with Module B + names from the report

function load(): State {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (raw) {
      const s = JSON.parse(raw) as State;
      if (s && s.v === 3) {
        // a first sync that was running when the tab closed has finished by now
        Object.values(s.accounts).forEach((acc) =>
          Object.values(acc).forEach((a) => {
            if (a?.syncing) { a.syncing = false; a.lastSync = Date.now(); }
          }),
        );
        return s;
      }
    }
  } catch { /* storage unavailable */ }
  return seed();
}

function notify(d: State, k: string, v: Notif["v"], kind: Tone, icon: IconName) {
  d.notifications.unshift({ id: `n${Date.now()}${Math.random().toString(16).slice(2, 6)}`, k, v, t: Date.now(), read: false, kind, icon });
  d.notifications = d.notifications.slice(0, 30);
}
function startSession(d: State) {
  d.session = true;
  d.auth = { attempts: 0, lockUntil: 0 };
  d.user.lang = d.lang;
}

export type LoginResult = "ok" | "mfa" | "bad" | "locked";
export type SaveWsResult = "ok" | "dupe";

function buildActions(act: <R>(fn: (d: State) => R) => R) {
  return {
    /* ---------- UI preferences ---------- */
    setLang: (l: Lang) => act((d) => { d.lang = l; d.user.lang = l; }),                // NFR-07
    resetDemo: () => act((d) => {
      const keep = { lang: d.lang, session: d.session };
      Object.assign(d, seed());
      d.lang = keep.lang; d.user.lang = keep.lang; d.session = keep.session;
    }),

    /* ---------- Screen 1–3: registration (FR-A01, UC-01 steps 1–2) ---------- */
    /** POST /auth/register */
    register: (p: { name: string; email: string; password: string; type: UserType }) =>
      act((d) => { d.pendingSignup = { ...p, lang: d.lang, sentAt: Date.now() }; }),
    /** POST /auth/verify-email/resend */
    resendVerification: () => act((d) => { if (d.pendingSignup) d.pendingSignup.sentAt = Date.now(); }),
    /** GET /auth/verify-email?token=… — verifies and creates the personal workspace */
    verifyEmail: () => act((d) => {
      const p = d.pendingSignup;
      if (!p) return;
      const now = Date.now();
      const wsId = `ws-${now}`;
      d.user = { name: p.name, email: p.email, password: p.password, type: p.type, lang: d.lang, calendar: "gregorian", verified: true, mfa: false, mfaSecret: "", recovery: [], exportReq: null, deleteReq: null };
      d.plan = "free"; d.renewsAt = null; d.pm = null;
      d.workspaces = [{ id: wsId, name: p.name, personal: true, lang: d.lang, c1: cssVar("--purple-500"), c2: cssVar("--mint-500"), logo: null, created: now }];
      d.currentWs = wsId;
      d.accounts = { [wsId]: {} };
      d.members = [{ id: `m${now}`, name: p.name, email: p.email, role: "owner", ws: "all", status: "active", me: true }];
      d.invoices = []; d.notifications = [];
      notify(d, "n.welcome", {}, "info", "sparkles");
      d.pendingSignup = null;
      startSession(d);
    }),

    /* ---------- Screen 2: log in (FR-A01, UC-01 alt 1a & 3a) ---------- */
    /** POST /auth/login — locks the account for 15 minutes after 5 failed attempts */
    login: (email: string, password: string): LoginResult => act((d) => {
      if (d.auth.lockUntil > Date.now()) return "locked";
      if (email.toLowerCase() === DEMO.email && password === DEMO.password && d.user.email !== DEMO.email) {
        const keep = { lang: d.lang, auth: d.auth };
        Object.assign(d, seed());
        d.lang = keep.lang; d.user.lang = keep.lang; d.auth = keep.auth;
      }
      if (d.user.email.toLowerCase() !== email.toLowerCase() || d.user.password !== password) {
        d.auth.attempts += 1;
        if (d.auth.attempts >= LOCK_ATTEMPTS) { d.auth.lockUntil = Date.now() + LOCK_MS; return "locked"; }
        return "bad";
      }
      d.auth.attempts = 0;
      if (d.user.mfa) return "mfa";
      startSession(d);
      return "ok";
    }),
    unlock: () => act((d) => { d.auth = { attempts: 0, lockUntil: 0 }; }),
    /** POST /auth/mfa/verify — authenticator-app code */
    verifyMfa: (code: string) => act((d) => {
      if (code !== DEMO.code) return false;   // demo: the real API checks the TOTP code
      startSession(d);
      return true;
    }),
    /** POST /auth/mfa/recovery — each recovery code works once. Returns codes left, or -1. */
    redeemRecoveryCode: (raw: string) => act((d) => {
      const clean = raw.toUpperCase().replace(/[^A-Z0-9]/g, "");
      const code = clean.length === 8 ? `${clean.slice(0, 4)}-${clean.slice(4)}` : clean;
      const i = d.user.recovery.indexOf(code);
      if (i === -1) return -1;
      d.user.recovery.splice(i, 1);
      startSession(d);
      return d.user.recovery.length;
    }),
    /** POST /auth/logout */
    logout: () => act((d) => { d.session = false; }),

    /* ---------- App shell ---------- */
    /** PUT /me/current-workspace — FR-A03: switch in under 2 s without logging out */
    switchWorkspace: (id: string) => act((d) => { d.currentWs = id; }),
    markRead: (id: string) => act((d) => { const n = d.notifications.find((x) => x.id === id); if (n) n.read = true; }),
    markAllRead: () => act((d) => { d.notifications.forEach((n) => { n.read = true; }); }),
    /** Lets other modules post to the same bell (Module B: publish failures FR-B06, approvals UC-02 step 9). */
    pushNotif: (k: string, v: Notif["v"], kind: Tone, icon: IconName) => act((d) => { notify(d, k, v, kind, icon); }),

    /* ---------- Screen 4: connected accounts (FR-A02, FR-A05) ---------- */
    /** GET /oauth/:platform/callback — confirms within 10 s, first sync within 5 min */
    connect: (wsId: string, p: Platform, handle: string) => act((d) => {
      const now = Date.now();
      d.accounts[wsId] = d.accounts[wsId] ?? {};
      d.accounts[wsId][p] = { handle, since: now, lastSync: null, syncing: true, syncDoneAt: now + 6000 };
      notify(d, "n.connected", { p, ws: wsId }, "success", "link");
    }),
    finishSync: (wsId: string, p: Platform) => act((d) => {
      const a = d.accounts[wsId]?.[p];
      if (!a || !a.syncing) return;
      a.syncing = false; a.lastSync = Date.now();
      notify(d, "n.synced", { p, ws: wsId }, "success", "refresh");
    }),
    /** DELETE /workspaces/:id/connections/:platform — tokens deleted within 1 minute */
    revoke: (wsId: string, p: Platform) => act((d) => {
      if (d.accounts[wsId]) delete d.accounts[wsId][p];
      notify(d, "n.revoked", { p, ws: wsId }, "danger", "x");
    }),

    /* ---------- Screen 5: plans & billing (UC-01 steps 4–5, alt 4a) ---------- */
    /** POST /billing/subscribe — SAR price + 15% VAT, VAT invoice within 1 minute */
    subscribe: (plan: Plan, card: { num: string; exp: string; method: "mada" | "card" }) => act((d) => {
      if (card.num.endsWith("0002")) return "declined" as const;   // demo decline
      const now = Date.now();
      const maxNo = d.invoices.reduce((mx, v) => Math.max(mx, parseInt(v.no.split("-").pop() ?? "0", 10) || 0), 0);
      const no = `INV-${new Date().getFullYear()}-${String(maxNo + 1).padStart(4, "0")}`;
      d.plan = plan; d.renewsAt = now + 30 * DAY;
      d.pm = { brand: card.method === "mada" ? "mada" : card.num.startsWith("4") ? "VISA" : "MC", last4: card.num.slice(-4), exp: card.exp };
      d.invoices.unshift({ no, date: now, plan, sub: PLAN_PRICE[plan] });
      notify(d, "n.invoice", { no, a: withVat(PLAN_PRICE[plan]) }, "info", "card");
      notify(d, "n.plan", { plan }, "success", "zap");
      return "ok" as const;
    }),
    /** PUT /billing/plan — move to a lower plan */
    changePlan: (plan: Plan) => act((d) => {
      d.plan = plan;
      if (plan === "free") d.renewsAt = null;
      if (plan !== "agency") d.currentWs = personalWs(d).id;
      notify(d, "n.plan", { plan }, "info", "card");
    }),

    /* ---------- Screen 6: client workspaces (FR-A03, UC-01 step 7) ---------- */
    /** POST /workspaces or PATCH /workspaces/:id */
    saveWorkspace: (id: string | null, data: { name: string; lang: Lang; c1: string; c2: string; logo: string | null }): SaveWsResult => act((d) => {
      if (d.workspaces.some((w) => w.id !== id && w.name.toLowerCase() === data.name.toLowerCase())) return "dupe";
      if (id) {
        const w = d.workspaces.find((x) => x.id === id);
        if (w) Object.assign(w, data);
      } else {
        const newId = `ws-${Date.now()}`;
        d.workspaces.push({ id: newId, created: Date.now(), ...data });
        d.accounts[newId] = {};
        notify(d, "n.workspace", { ws: newId }, "info", "briefcase");
      }
      return "ok";
    }),

    /* ---------- Screen 7: team & roles (FR-A04, UC-01 step 8, alt 8a) ---------- */
    /** POST /workspaces/members/invitations — expires after 7 days */
    invite: (email: string, role: Role, ws: string[]) => act((d) => {
      if (d.members.some((m) => m.email.toLowerCase() === email.toLowerCase())) return "dupe" as const;
      d.members.push({ id: `m${Date.now()}`, name: "", email, role, ws: ws.length === d.workspaces.length ? "all" : ws, status: "pending", invitedAt: Date.now() });
      notify(d, "n.invited", { e: email }, "info", "send");
      return "ok" as const;
    }),
    /** POST /workspaces/members/invitations/:id/resend */
    resendInvite: (id: string) => act((d) => { const m = d.members.find((x) => x.id === id); if (m) m.invitedAt = Date.now(); }),
    /** DELETE /workspaces/members/:id */
    removeMember: (id: string) => act((d) => { d.members = d.members.filter((m) => m.id !== id); }),
    /** PATCH /workspaces/members/:id { role } */
    changeRole: (id: string, role: Role) => act((d) => { const m = d.members.find((x) => x.id === id); if (m) m.role = role; }),

    /* ---------- Screen 8: settings / profile ---------- */
    /** PATCH /me */
    updateProfile: (name: string, type: UserType) => act((d) => {
      d.user.name = name; d.user.type = type;
      const meM = d.members.find((m) => m.me);
      if (meM) meM.name = name;
    }),
    /** PATCH /me { calendar } — NFR-09 */
    setCalendar: (c: Calendar) => act((d) => { d.user.calendar = c; }),
    /** POST /auth/mfa/enable — UC-01 step 3; returns the new recovery codes */
    enableMfa: (secret: string, code: string) => act((d) => {
      if (code !== DEMO.code) return null;
      const codes = genRecoveryCodes();
      d.user.mfa = true; d.user.mfaSecret = secret; d.user.recovery = codes;
      notify(d, "n.mfa", {}, "success", "shieldCheck");
      return codes;
    }),
    /** POST /auth/mfa/disable */
    disableMfa: () => act((d) => { d.user.mfa = false; d.user.recovery = []; }),
    /** POST /me/data-export — NFR-06 */
    requestExport: () => act((d) => { d.user.exportReq = Date.now(); }),
    /** POST /me/deletion — NFR-06: deleted within 30 days */
    requestDeletion: () => act((d) => { d.user.deleteReq = Date.now(); }),
  };
}

export type Actions = ReturnType<typeof buildActions>;

interface StoreValue {
  s: State;
  lang: Lang;
  t: (key: string, vars?: Record<string, string | number>) => string;
  fmt: Fmt;
  actions: Actions;
}

const StoreCtx = createContext<StoreValue | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [s, setS] = useState<State | null>(null);
  const ref = useRef<State | null>(null);

  useEffect(() => { const st = load(); ref.current = st; setS(st); }, []);
  useEffect(() => { if (s) { try { localStorage.setItem(STORE_KEY, JSON.stringify(s)); } catch { /* ignore */ } } }, [s]);
  useEffect(() => {
    if (!s) return;
    document.documentElement.lang = s.lang;
    document.documentElement.dir = s.lang === "ar" ? "rtl" : "ltr";
  }, [s?.lang]); // eslint-disable-line react-hooks/exhaustive-deps

  const act = useCallback(<R,>(fn: (d: State) => R): R => {
    const d = structuredClone(ref.current as State);
    const r = fn(d);
    ref.current = d;
    setS(d);
    return r;
  }, []);
  const actions = useMemo(() => buildActions(act), [act]);

  // Finish the simulated first data sync (FR-A02: within 5 minutes; shortened for the demo).
  useEffect(() => {
    if (!s) return;
    const timers: ReturnType<typeof setTimeout>[] = [];
    Object.entries(s.accounts).forEach(([wsId, acc]) =>
      (Object.keys(acc) as Platform[]).forEach((p) => {
        const a = acc[p];
        if (a?.syncing) timers.push(setTimeout(() => actions.finishSync(wsId, p), Math.max(500, (a.syncDoneAt ?? 0) - Date.now())));
      }),
    );
    return () => timers.forEach(clearTimeout);
  }, [s?.accounts, actions]); // eslint-disable-line react-hooks/exhaustive-deps

  const value = useMemo<StoreValue | null>(() => {
    if (!s) return null;
    const lang = s.lang;
    const t = (key: string, vars?: Record<string, string | number>) => translate(lang, key, vars);
    return { s, lang, t, fmt: makeFmt(lang, s.user.calendar), actions };
  }, [s, actions]);

  if (!value) return <div className="boot" aria-busy="true" />;
  return <StoreCtx.Provider value={value}>{children}</StoreCtx.Provider>;
}

export function useStore() {
  const v = useContext(StoreCtx);
  if (!v) throw new Error("useStore must be used inside <StoreProvider>");
  return v;
}
