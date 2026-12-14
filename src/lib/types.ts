/**
 * Domain types for Module A (UC-01). Names follow the Final Report
 * (e.g. `Platform` is the same type used by the Adapter pattern in §12.6.1).
 */
import type { IconName } from "./icons";
export type { IconName };

export type Lang = "ar" | "en";
export type Calendar = "gregorian" | "hijri";              // NFR-09
export type Plan = "free" | "starter" | "agency";           // Table 4
export type Role = "owner" | "admin" | "editor" | "viewer"; // FR-A04
export type Platform = "instagram" | "x" | "snapchat" | "gsc"; // FR-A02
export type UserType = "solo" | "agency" | "creator";       // Table 8 user groups

export interface User {
  name: string;
  email: string;
  /** Demo only — the real API never returns a password. */
  password: string;
  type: UserType;
  lang: Lang;
  calendar: Calendar;
  verified: boolean;
  mfa: boolean;
  mfaSecret: string;
  recovery: string[];
  exportReq: number | null;
  deleteReq: number | null;
}

export interface Workspace {
  id: string;
  name: string;
  personal?: boolean;
  lang: Lang;
  c1: string; // primary brand colour
  c2: string; // secondary brand colour
  logo: string | null;
  created: number;
}

export interface Connection {
  handle: string;
  since: number;
  lastSync: number | null;
  syncing?: boolean;
  syncDoneAt?: number;
}

export interface Member {
  id: string;
  name: string;
  email: string;
  role: Role;
  ws: "all" | string[];
  status: "active" | "pending";
  invitedAt?: number;
  me?: boolean;
}

export interface Invoice {
  no: string;
  date: number;
  plan: Plan;
  sub: number; // amount before VAT, SAR
}

export interface PaymentMethod {
  brand: string;
  last4: string;
  exp: string;
}

/** Colour pairs from the Design System (fill-100 + text-700). */
export type Tone = "neutral" | "success" | "info" | "warning" | "danger";
export interface Notif {
  id: string;
  k: string;
  v: Record<string, string | number>;
  t: number;
  read: boolean;
  kind: Tone;
  icon: IconName;
}

export interface PendingSignup {
  name: string;
  email: string;
  password: string;
  type: UserType;
  lang: Lang;
  sentAt: number;
}

export interface State {
  v: 3;
  lang: Lang;
  session: boolean;
  auth: { attempts: number; lockUntil: number };
  pendingSignup: PendingSignup | null;
  user: User;
  plan: Plan;
  renewsAt: number | null;
  pm: PaymentMethod | null;
  currentWs: string;
  workspaces: Workspace[];
  accounts: Record<string, Partial<Record<Platform, Connection>>>;
  members: Member[];
  invoices: Invoice[];
  notifications: Notif[];
}
