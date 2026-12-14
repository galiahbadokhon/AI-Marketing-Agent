import type { Plan, Platform } from "./types";

export const MIN = 60 * 1000;
export const HOUR = 60 * MIN;
export const DAY = 24 * HOUR;

export const PLATFORMS: Platform[] = ["instagram", "x", "snapchat", "gsc"];
export const PLAN_ORDER: Plan[] = ["free", "starter", "agency"];
/** Table 4 — prices exclude 15% VAT. */
export const PLAN_PRICE: Record<Plan, number> = { free: 0, starter: 189, agency: 499 };
export const VAT = 0.15;

export const LOCK_ATTEMPTS = 5;      // FR-A01
export const LOCK_MS = 15 * MIN;     // FR-A01
export const VERIFY_LINK_HOURS = 24; // UC-01 step 2
export const INVITE_MS = 7 * DAY;    // UC-01 alt 8a
export const RESEND_COOLDOWN_S = 60;
export const LOGO_MAX_BYTES = 2 * 1024 * 1024;

export const SETTINGS_ROUTES = ["profile", "accounts", "billing", "workspaces", "team"] as const;
export type SettingsRoute = (typeof SETTINGS_ROUTES)[number];
