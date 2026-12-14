# Tempo — AI-powered marketing co-pilot (web app)

CS 3151 Software Engineering · Effat University · Dr. Passent Elkafrawy
Team: Galiah Badokhon · Reman Almarri · Mays Almousa

This project merges **Module A + App Shell (Reman)**, **Module B (Mays)** and **Modules C + D (Galiah, screens 14–19)** into one app.

- Stack from the Final Report (Table 5, Table 22): **Next.js + TypeScript**, talking to the NestJS REST API (Fig. 15).
- Look and structure from **Tempo Design System v1.0**: `tokens.css`, Readex Pro, shared components,
  App Shell, `locales/ar.json` + `locales/en.json`, one `mock/data.json` (client "Noon Saudi").

## Run

**Mac:** double-click `start-tempo.command` (installs packages, then opens the app).

**Terminal:**
```bash
npm install          # Windows PowerShell: npm.cmd install
npm run dev          # → http://localhost:3000
```
Demo log-in: `khalid@agency.sa` / `Tempo@2026` · MFA `123456` · recovery code `7KQ2-M9XD`.
Test card: any 16 digits; ending in `0002` = declined (UC-01 alt 4a).

Optional real AI drafts: copy `.env.example` to `.env.local` and add `ANTHROPIC_API_KEY`. Without it the Studio uses demo drafts.

## Screens

### App Shell + Module A — Reman (UC-01)
| # | Screen | Route | Report |
|---|--------|-------|--------|
| — | App Shell (sidebar Dashboard · Content · Analytics · Reports · Settings, top bar with client switcher, search, language, notifications; bottom tabs < 768px) | all signed-in pages | FR-A03, NFR-07, presentation slide 5 |
| 1 | Sign Up | `/signup` | FR-A01, UC-01 step 1 |
| 2 | Log In (5 attempts → 15-min lock, MFA, recovery code) | `/login` | FR-A01, alt 1a, 3a |
| 3 | Verify Email (link valid 24 h) | `/verify-email` | UC-01 step 2 |
| 4 | Connected Accounts (OAuth, revoke) | `/settings/accounts` | FR-A02, FR-A05, alt 6a, 6b |
| 5 | Plans & Billing (Free / 189 / 499 + 15% VAT) | `/settings/billing` | UC-01 steps 4–5, alt 4a, Table 4 |
| 6 | Client Workspaces (name, logo, language, 2 brand colours) | `/settings/workspaces` | FR-A03, alt 7a |
| 7 | Team & Roles (Admin / Editor / Viewer, resend invite) | `/settings/team` | FR-A04, alt 8a |
| 8 | Settings / Profile (language, MFA, PDPL data, Hijri/Gregorian) | `/settings/profile` | NFR-06, NFR-07, NFR-09 |

### Modules C + D — Galiah (UC-03, UC-04) · sidebar "Dashboard", "Analytics", "Reports"
| # | Screen | Route | Report |
|---|--------|-------|--------|
| 14 | Dashboard (KPIs per connected platform, 7 / 30 days, change vs. previous period, 20% drop alert, reach chart, top post) | `/dashboard` | FR-C01, FR-C05 |
| 15 | Website analytics (Search Console KPIs, clicks chart, top searches, CSV export) | `/analytics` | FR-C06 |
| 16 | Notifications (full list behind the bell, all / unread, opens the related page) | `/notifications` | FR-C05, FR-B06 |
| 17 | Generate report (period, Arabic / English / both, sections, client branding) | `/reports` | FR-D01–D03 |
| 18 | Report preview (PDF via print, 7-day share link) | `/reports/[id]` · public `/share/[token]` | FR-D04 |
| 19 | Reports history | `/reports/history` | UC-04 |

### Module B — Mays (UC-02) · sidebar "Content"
| # | Screen | Route | Report |
|---|--------|-------|--------|
| 9 | AI Content Studio | `/studio` | UC-02 steps 1–6 · FR-B01–B04 · alt 3a, 4a, 4b, 5a, 6a |
| 10 | Schedule post (modal) | from Studio, Calendar, Posts | UC-02 steps 7–9 · FR-B05 · alt 8a |
| 11 | Content Calendar (month / week) | `/calendar` | FR-B05, NFR-09 |
| 12 | Posts & drafts | `/posts` | FR-B06 · alt 11a, 11b |
| 13 | Approvals | `/approvals` | UC-02 step 9 (Approve Post extension) · alt 9a · FR-A04 |

## How the two modules connect
- **Workspaces (FR-A03):** posts belong to the client workspace chosen in the top bar; each client has its own calendar and posts.
- **Roles (FR-A04):** come from Settings › Team. Viewers only view; Editors write, and when the workspace requires approval their posts wait for an Owner/Admin; Owners and Admins approve and schedule.
- **Approval:** "Approve Post extends UC-02 when a workspace requires approval" (report §9.3) — a per-workspace switch on the Approvals page (Agency plan, Table 4).
- **Connected accounts (UC-02 precondition, step 8):** the Studio needs at least one connected social account, and scheduling checks each chosen platform is connected — otherwise it links to Settings › Connected accounts.
- **Credits (alt 3a):** when AI credits run out the Studio links to Settings › Plans & billing.
- **Notifications:** publish failures (FR-B06), approvals / rejections and published posts go to the same bell.
- **Analytics ↔ Connected accounts:** Dashboard, Analytics and new reports only show platforms connected in Settings › Connected accounts; "last synced" comes from there too. Search Console sections need GSC connected.
- **Top posts ↔ Module B:** the top posts on the Dashboard and in reports are the *published* posts of the current client (reach + engagement rate collected after publishing).
- **Reports ↔ Workspaces:** a report copies the client's name, logo and colours (FR-D03) and is written in Arabic, English or both (FR-D02), independent of the UI language. Reports are snapshots — they don't change when new data syncs.
- **Notifications:** metric drops over 20% (FR-C05) and "report ready" go to the same bell; "See all notifications" opens screen 16.
- **Dates:** follow the user's Hijri / Gregorian setting (NFR-09); Module B always shows Saudi time (AST).

## Where every detail comes from
| In the app | Source |
|---|---|
| Sidebar, client switcher "Noon Saudi", search, AI suggestion card (caption, English translation, hashtags, best time, "High reach") | Presentation, slide 5 |
| Khalid Al-Otaibi (agency account manager, Jeddah), two junior editors, a client with view-only access, a perfume brand and a café as clients | Report §7.2, §7.4, §7.5 |
| Plans Free / Starter SAR 189 / Agency SAR 499 | Presentation + report Table 4 |
| Dialects, brief ≤ 500, tone, occasion, 3 drafts in 10 s, score, edit with character count, 1–5 stars, regenerate, 90 days, best 3 slots (8–10 PM) | FR-B01–B05, UC-02 |
| Tones Playful / Elegant · occasions White Friday, Ramadan, Eid, National Day, Founding Day | Report §7.5, §4, slide 5 |
| Failures: retry, reconnect, export and post manually, saved as draft + alert | FR-B06, UC-02 alt 8a, 11a, 11b |
| Strategy pattern per dialect, AI gateway, fallback provider, content filter | Report §12.5, §13, NFR-11, UC-02 alt 4b, 5a |

Not in the documents (technical values): each platform's caption limit (Instagram 2,200 · X 280 · Snapchat 250) — needed for FR-B04's "count against each platform's limit"; and the content filter's word list (`src/lib/ai/service.ts`, empty by default — add the agency's terms).

## Structure (Design System §05)
```
src/
  styles/tokens.css, app.css (Reman), content.css (Mays) ← only tokens
  locales/ar.json, en.json        ← all UI text
  mock/data.json                  ← shared fake data; "content" = Module B posts
  components/                     ← shared components (PascalCase)
  app/(auth)/                     ← signup · login · verify-email            (Reman)
  app/(app)/settings/             ← profile · accounts · billing · workspaces · team (Reman)
  app/(app)/studio, calendar, posts, approvals                               (Mays)
  app/(app)/dashboard, analytics, notifications, reports                     (Galiah)
  app/share/[token]/              ← public report link, no login (FR-D04)
  app/api/generate/route.ts       ← AI drafts endpoint
  features/content/               ← Module B parts (ScheduleModal, DraftCard, PostDetailModal, ContentTabs)
  lib/store.tsx                   ← Module A data layer (each action names its REST endpoint)
  lib/content/                    ← Module B data layer, Saudi-time helpers, platform limits
  lib/analytics/                  ← Module C data layer (per workspace, only connected platforms), top posts
  lib/reports/                    ← Module D store (snapshots, share links) + summary/recommendations text
  features/insights/              ← ReportDocument, ReportsTabs, range picker, share/print helpers
  styles/insights.css             ← Modules C + D styles (tokens only)
  lib/ai/                         ← DialectStrategy, AiGateway, ContentStudioService (report §13)
```

## Shared components
| Component | Owner (Design System) | Note |
|-----------|----------------------|------|
| AppShell, SidebarNav, TextField | Reman | |
| Button, PlatformChip, StatusBadge | Mays | PlatformChip uses the official platform icons |
| Card, SegmentedControl | Galiah | built by Reman to the spec — Galiah can take them over |
| KpiCard, Chart | Galiah | Chart = plain SVG line/bar, no chart library |
| Badge, Alert, Modal, ConfirmModal, Toast, Avatar, WorkspaceLogo, PasswordField, OtpInput, LanguageToggle, Icon, Logo | shared | |

## Credits
Platform icons (Instagram, Snapchat, X, Google): [Font Awesome Free](https://fontawesome.com/license/free) brands, CC BY 4.0, via [react-icons](https://react-icons.github.io/react-icons/) (MIT). The icons are trademarks of their owners and only show which platform a post goes to.

## Checks before merge (Design System §05)
- No hex colours or px sizes in screens: only `var(--…)` tokens and the text classes (`.h1`, `.body`, `.label` …).
- Every screen tested in Arabic (RTL) and English (LTR), desktop and phone.

## Demo notes (Modules C + D)
- Analytics numbers come from `mock/data.json` → `analytics` (Noon Saudi 7-day numbers = the screens design). Noon Saudi has all three platforms; Khalid's own workspace has Instagram + X; Perfume brand has Instagram; Café has nothing connected (shows the empty state).
- "Custom" date range from the design is not built — the API will need `GET /analytics?from&to`.
- The executive summary and recommendations are rule-based from the report's numbers (`lib/reports/insights.ts`); the API can swap in the AI gateway.
- Share links open in the same browser in the demo (reports live in localStorage until the API exists).
