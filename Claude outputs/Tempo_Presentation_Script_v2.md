# TEMPO — Presentation Script (16 Slides)
**CS3151 · Software Engineering · Effat University · Fall 2026**
**Supervisor: Dr. Passent Elkafrawy**

---

> **Speaker assignments:**
> - 🟣 **GHALIAH** — Slides 1–5 (~7 min)
> - 🟢 **REMAN** — Slides 6–11 (~9 min) ← longest
> - 🔵 **MAYS** — Slides 12–16 (~6 min)

---

## 🟣 GHALIAH — Slides 1 to 5

---

### SLIDE 1 — Cover

Good [morning/afternoon], Dr. Passent and everyone here.

My name is Ghaliah Badokhon, and I'm presenting today alongside my teammates Reman Almarri and Mays Almousa.

Our project is **Tempo** — an AI-powered marketing co-pilot built specifically for Saudi brands.

Tempo is built on GPT-4o, Next.js, Node.js, PostgreSQL, and Redis — a modern full-stack designed to serve Saudi SMEs and marketing agencies with bilingual content at scale.

We'll walk you through our complete Software Requirements Specification: the market opportunity, our research foundation, the system requirements, and the architecture behind Tempo. Let's begin.

---

### SLIDE 2 — Market Analysis

The Saudi digital marketing software market represents a **SAR 3.5 billion** total addressable market. Our serviceable segment — Saudi SMEs in social-heavy sectors with 1 to 50 employees — is SAR 1.1 billion. Our realistic Year-1 target is SAR 1.7 million, based on 500 customers at an average of SAR 282 per month.

Looking at competitors: Buffer, Hootsuite, Sprout Social, and Canva all share one critical failure — none of them support native Arabic content generation, Snapchat scheduling, or compliance with Saudi's Personal Data Protection Law, PDPL.

Tempo fills every one of those gaps. We offer GPT-4o Arabic-plus-English drafting, Snapchat scheduling, and PDPL-compliant hosting on AWS Bahrain — all at zero to 499 SAR per month. That is a price point SMEs can actually afford.

---

### SLIDE 3 — Research Foundation

Our design decisions are grounded in five peer-reviewed sources.

**Brown et al. (2020)** introduced GPT-3, proving large language models can produce human-quality text with minimal examples. The gap: no cultural specificity for Gulf Arabic dialects.

**Achiam et al. (2023)** published the GPT-4 Technical Report, demonstrating strong multilingual reasoning — but still no domain-specific Arabic marketing tone control.

**Antoun et al. (2020)** developed AraBERT, a transformer pre-trained on Arabic text with strong NLU results. The limitation: it understands Arabic, but doesn't generate it, and dialect variation remains a problem.

**Andariesta and Wasesa (2023)** showed that ML-based engagement prediction works when brand history exists. The gap: cold-start brands with no data cannot benefit.

Finally, **Alotaibi and Aljaafari (2024)** found that digital trust and localised UX are the key drivers of Saudi social commerce adoption. No existing tool addresses both together for Saudi SMEs.

These five gaps directly shaped Tempo's feature set.

---

### SLIDE 4 — Six Gaps Tempo Addresses

The literature and market analysis revealed **six clear gaps** that Tempo is built to close.

**G1 — Bilingual Marketing AI:** No tool generates authentic Arabic and English content with Gulf dialect nuance. Tempo uses GPT-4o with custom brand voice prompts.

**G2 — PDPL Compliance and Trust:** No marketing platform stores data in GCC-region hosting. Tempo runs entirely on AWS Bahrain.

**G3 — All-in-One at SME Cost:** A combined AI content, scheduling, and analytics tool currently costs over SAR 2,500 per month. Tempo's starter plan begins at SAR 189.

**G4 — Snapchat Scheduling:** Snapchat reaches 21 million+ Saudi users daily, yet no affordable tool schedules natively to Snapchat. Tempo does.

**G5 — Affordable PDF Reports:** Client-ready analytics reports exist only in Sprout Social at SAR 2,500-plus. Tempo offers branded PDF export at every plan tier.

**G6 — Arabic-First UX:** Every major platform is English-first. Tempo provides a native Arabic RTL interface with Hijri calendar support and Saudi regional defaults.

---

### SLIDE 5 — UI/UX Prototype

Before we move into requirements, I want to show you what Tempo looks like for a real user.

This is our high-fidelity prototype on both laptop and mobile. The overview screen tracks performance across Instagram, Snapchat, and X — showing reach, engagement, and story views in real time, with a split between Arabic-language and English-language content.

On the right panel, the AI Content Suggestion feature generates a bilingual draft for an upcoming campaign: Arabic text and its English translation side by side, with a predicted best-time-to-post highlighted.

The interface is dark-themed, fully RTL-ready, and consistent across devices. This prototype was validated with five usability testers and directly informed our final requirements.

I'll now hand over to Reman for the user research and system requirements.

---

## 🟢 REMAN — Slides 6 to 11

---

### SLIDE 6 — Two Primary Personas

Thank you, Ghaliah.

Our user research consisted of **11 stakeholder interviews** and **68 survey responses**, giving us a 57% response rate. From this data we identified two primary personas that drive every requirement in Tempo.

The first is **Noura Al-Rashidi** — a 31-year-old SME owner running a fashion boutique in Jeddah. Her goal is to grow her Instagram from 8,000 to 50,000 followers by posting bilingual content five times a week. Her pain points are clear: no Arabic-native tools exist, existing tools are too expensive for SMEs, and there's no Snapchat scheduling option anywhere on the market. She said it best: *"I need something that understands how Saudi women talk — not generic AI translation."* Noura fits our Starter Plan at SAR 189 per month in the Marketer role.

The second is **Mohammed Al-Zahrani** — a 28-year-old digital marketing manager at an agency in Riyadh. He manages more than 8 brand clients and desperately needs approval workflows, team collaboration features, and professional client PDF reports. Right now, he's using four disconnected tools to do what one platform should do. His words: *"If one platform could do what four of my current tools do, I would switch tomorrow."* Mohammed fits our Agency Plan at SAR 499 per month in the Agency Manager role.

These two personas anchor every user story, every use case, and every functional requirement that follows.

---

### SLIDE 7 — User Stories: US-01 to US-15

We defined **15 user stories** covering the full workflow from onboarding to publishing to reporting — each one mapped to a specific functional requirement.

Starting with the **Must-have** stories — the core of Tempo:
- **US-01**: As a Marketer, I want to register with Google OAuth or email, so I can access Tempo securely. This maps to FR-001.
- **US-02**: Create and manage workspaces, keeping brands and clients separate — FR-002.
- **US-03**: Generate AI content in Arabic and English without manual translation — FR-003. This is Tempo's core value.
- **US-04**: Schedule posts to Instagram, X, Snapchat, and LinkedIn so content publishes automatically at the right time — FR-004.
- **US-05**: Connect social platform accounts so Tempo can publish on the user's behalf — FR-005.
- **US-06**: View an analytics dashboard per platform to understand what performs best — FR-006.
- **US-07**: Export branded PDF performance reports to share with clients — FR-007.
- **US-08**: Subscribe and manage billing to control costs — FR-008.

The **Should-have** stories add collaboration and agency features:
- **US-09**: Set a brand voice and tone profile so AI drafts match the brand personality — FR-009.
- **US-10**: Invite team members and assign roles — FR-010.
- **US-11**: Approve or reject posts before they publish to maintain quality control — FR-011.
- **US-12**: Manage multiple client workspaces — FR-002.

And a **Could-have**:
- **US-13**: See AI-suggested best posting times to maximise engagement — FR-004.

Rounding out Must-haves:
- **US-14**: Admin panel for user and platform management — FR-012.
- **US-15**: Use the interface in Arabic RTL with Hijri dates, so the app feels native — FR-003.

Every story is fully traceable to a functional requirement.

---

### SLIDE 8 — Four Core Use Cases

From our 15 user stories, we derived **four core use cases** that model the complete user journey.

**UC-01 — Manage Account and Workspace:** This covers registration, authentication, workspace creation, and team role management. It links to FR-001, 002, 005, 009, and 010. Actors are the Marketer and Agency Manager.

**UC-02 — Create and Publish Content:** This is Tempo's most critical flow — generating bilingual AI drafts, scheduling them across platforms, and routing them through an approval workflow. It links to FR-003, 004, 005, 009, and 011. Actors are the Marketer, Agency Manager, and the system Scheduler.

**UC-03 — Analyse Performance and Report:** View multi-platform analytics and export branded PDF client reports. Links to FR-006 and 007. Actors are the Marketer and Agency Manager.

**UC-04 — Manage Subscription and Platform:** Select, upgrade, or cancel plans via HyperPay. Admin manages users and the platform. Links to FR-008 and 012.

Together, these four use cases map the complete lifecycle a Tempo user goes through — from onboarding, to publishing, to reporting, to billing.

---

### SLIDE 9 — Use Case Diagram

This diagram visualises all four use cases inside the Tempo system boundary.

We have two human actors. The **Solo Marketer** — represented by Nora — and the **Agency Manager** — represented by Khalid. Both actors interact with all four use cases inside the system.

On the right, three external systems are involved via "uses" relationships: the **Social Media Platform API** — covering Instagram, X, Snapchat, and LinkedIn — for publishing and analytics. The **AI Engine** — GPT-4o — for content generation. And the **PDF Generator** for branded client reports.

The solid arrows show actors initiating use cases. The dashed arrows show the system delegating to external services. This separation is important — Tempo orchestrates the AI and the platforms, but never stores content on behalf of a third-party server outside the GCC region.

---

### SLIDE 10 — Context Diagram

The context diagram shows Tempo's boundaries at the system level — who interacts with it and what it connects to.

On the left, three human actors: the **Marketer** (Noura), the **Agency Manager** (Mohammed), and the **Platform Administrator** who handles moderation and support.

On the right, Tempo integrates with four external systems: **Social Platforms** — Instagram, X, Snapchat, LinkedIn — for publishing and analytics data. **OpenAI GPT-4o** for AI content generation. **HyperPay** for GCC-compliant billing. And **SendGrid** for transactional emails including account verification and notifications.

Critically, Tempo itself runs on **Next.js 14, Node.js, and PostgreSQL**, hosted on **AWS Bahrain in region me-south-1**. This is not an incidental technical detail — it is a core PDPL compliance requirement that no competitor currently meets.

I'll now pass to Mays for the system modelling and architecture.

---

### SLIDE 11 — UC-02: Create & Publish Content (Sequence Diagram)

Before I hand over, I want to walk through UC-02 in detail — the sequence for creating and publishing content, which is Tempo's most important flow.

The sequence spans five components and **11 steps**:

1. The **Marketer** enters a prompt along with their brand voice settings.
2. The system sends a **POST request to /posts/generate** with JWT authentication.
3. The API Gateway calls **buildPrompt**, passing the brand voice and language parameters.
4. The **Content AI** makes a GPT-4o call and returns an Arabic-plus-English draft.
5. The draft is returned to the Marketer in **under 10 seconds**.
6. The Marketer **reviews, edits, and sets a publishing schedule**.
7. The post is submitted with status **IN_REVIEW**.
8. The Agency Manager **approves it** — PATCH request updates status to APPROVED.
9. The API Gateway **enqueues the post** with the scheduled timestamp in Redis.
10. At the scheduled time, the Scheduler **publishes to the Social Platform** using the stored OAuth access token.
11. The platform returns **200 OK** — post status becomes PUBLISHED.

At the bottom of the slide, you can see the **state machine**: DRAFT → IN_REVIEW → APPROVED → SCHEDULED → PUBLISHED, with FAILED or CANCELLED on error. This is what gives Tempo its quality control — nothing publishes without passing through the approval gate.

Now over to Mays.

---

## 🔵 MAYS — Slides 12 to 16

---

### SLIDE 12 — 4-Layer Architecture

Thank you, Reman.

Tempo's architecture has four layers. The **Client** layer is the web app and admin dashboard built with Next.js. The **API layer** handles authentication, AI content generation, scheduling, analytics, and billing. The **Data layer** uses PostgreSQL, Redis, and S3 — all hosted on AWS Bahrain for PDPL compliance. And the **External layer** connects to OpenAI, the social platform APIs, HyperPay, and SendGrid.

---

### SLIDE 13 — Domain Classes & Design Patterns

The system is built around 10 domain classes — including User, Workspace, Post, Schedule, and Report — and uses 7 design patterns: Layered Architecture, Strategy, Adapter, Factory Method, Repository, Observer, and Singleton. These patterns keep the code clean, testable, and easy to extend.

---

### SLIDE 14 — Live Interface Preview

Here's what users actually see. The dashboard shows analytics across all platforms in one place. The AI suggestion panel generates bilingual drafts instantly. The app is fully mobile-responsive and built Arabic-first — with RTL layout and Hijri calendar support.

---

### SLIDE 15 — SDGs and Strategy 2030

Tempo aligns with four SDGs: economic growth, AI innovation, affordable tools for SMEs, and global connectivity. It also supports Vision 2030 through the digital economy, SME empowerment, local data sovereignty on AWS Bahrain, and local entrepreneurship.

---

### SLIDE 16 — Thank You

That's Tempo — an AI-powered marketing co-pilot built for Saudi brands.

Thank you, Dr. Passent. We're Ghaliah, Reman, and Mays from CS3151 Group 302. We're happy to answer any questions.

---

> **Timing guide:**
> - 🟣 Ghaliah (Slides 1–5): ~7 minutes
> - 🟢 Reman (Slides 6–11): ~9 minutes ← longest
> - 🔵 Mays (Slides 12–16): ~3–4 minutes
> - Q&A: ~5 minutes
> - **Total: ~27 minutes**
