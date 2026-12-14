# TEMPO — Presentation Script
**CS3151 · Software Engineering · Effat University · Fall 2026**
**Supervisor: Dr. Passent Elkafrawy**

---

> **Speaker assignments:**
> - 🟣 **GHALIAH** — Slides 1–4 (Introduction, Market, Literature, Gaps)
> - 🟢 **REMAN** — Slides 5–8 (UI/UX, Personas, User Stories, Use Cases)
> - 🔵 **MAYS** — Slides 9–12 (Use Case Diagram, Context, Sequence, Architecture)

---

## 🟣 GHALIAH — Slides 1 to 4

---

### SLIDE 1 — Cover

*[Stand, make eye contact with the panel before speaking]*

Good [morning/afternoon], Dr. Passent and everyone here.

My name is Ghaliah Badokhon, and I'm presenting today alongside my teammates Reman Almarri and Mays Almousa.

Our project is called **Tempo** — an AI-powered marketing co-pilot built specifically for Saudi brands.

Tempo is built on GPT-4o, Next.js, Node.js, PostgreSQL, and Redis — a modern stack designed to handle bilingual content at scale.

Throughout this presentation, we'll walk you through the full Software Requirements Specification: our market analysis, the research gaps that motivated Tempo, our system requirements, and the architecture behind it.

Let's begin.

---

### SLIDE 2 — Market Analysis

The Saudi digital marketing software market is valued at **SAR 3.5 billion** in total addressable market. Our serviceable market — Saudi SMEs in social-heavy sectors — is SAR 1.1 billion, and our Year-1 target is a realistic SAR 1.7 million, based on 500 customers at SAR 282 per month.

Looking at the competitive landscape: existing tools like Buffer, Hootsuite, Sprout Social, and Canva all share a critical limitation — none of them offer native Arabic content generation, Snapchat scheduling, or compliance with Saudi data protection law, known as PDPL.

Tempo changes this. We offer GPT-4o Arabic-plus-English drafting, Snapchat scheduling, and full PDPL-aligned hosting on AWS Bahrain — all starting at zero to 499 SAR per month. That's a price point SMEs can actually afford.

---

### SLIDE 3 — Literature Review

Our design decisions are grounded in five peer-reviewed sources.

**Brown et al. (2020)** introduced GPT-3, proving large language models can produce human-quality text with minimal training. The gap we identified: no cultural specificity for Gulf Arabic dialects.

**Achiam et al. (2023)** published the GPT-4 Technical Report, demonstrating strong multilingual reasoning — but still no domain-specific Arabic marketing tone control.

**Antoun et al. (2020)** developed AraBERT — a transformer pre-trained on Arabic text with strong NLU results. The limitation: it understands Arabic, but doesn't generate it, and dialect variation remains difficult.

**Andariesta and Wasesa (2023)** showed that ML-based engagement prediction works when brand history is available. The gap: cold-start brands with no history cannot benefit.

Finally, **Alotaibi and Aljaafari (2024)** found that digital trust and localised UX are the primary drivers of social commerce adoption in Saudi Arabia. No existing tool addresses both trust and UX together for Saudi SMEs.

These five gaps directly shaped Tempo's feature set.

---

### SLIDE 4 — Six Gaps Tempo Addresses

Taken together, the literature and market research revealed **six clear gaps** that Tempo is built to fill.

**G1 — Bilingual Marketing AI:** No tool today generates authentic Arabic and English content with Gulf dialect nuance. Tempo uses GPT-4o with custom brand voice prompts to solve this.

**G2 — PDPL Compliance and Trust:** No marketing platform stores data in GCC-region hosting or is built for Saudi PDPL compliance. Tempo runs entirely on AWS Bahrain.

**G3 — All-in-One at SME Cost:** Combining AI content, scheduling, and analytics in one tool currently costs over SAR 2,500 per month. Tempo's starter plan begins at SAR 189.

**G4 — Snapchat Scheduling:** Snapchat reaches over 21 million Saudi users daily, yet no affordable tool offers native Snapchat scheduling. Tempo does.

**G5 — Affordable PDF Reports:** Client-ready analytics reports exist only in Sprout Social at SAR 2,500-plus per month. Tempo offers branded PDF export at every plan tier.

**G6 — Arabic-First UX:** Every major platform is English-first. Tempo provides a native Arabic RTL interface with Hijri calendar support and Saudi regional defaults.

I'll now hand over to Reman, who will walk us through the user research and system requirements.

---

## 🟢 REMAN — Slides 5 to 8

---

### SLIDE 5 — UI/UX Prototype

*[Advance to the mockup slide]*

Thank you, Ghaliah.

Before diving into the requirements, I want to show you what Tempo looks like in practice.

This is our high-fidelity prototype — rendered on both a laptop dashboard and a mobile view. On the left panel, you can see the Overview screen tracking performance across Instagram, Snapchat, and X — in real time, across both Arabic and English content streams.

On the right, the AI Content Suggestion panel generates a bilingual draft for an upcoming campaign — with Arabic text and its English translation shown side by side — and predicts the optimal time to post for maximum reach.

The interface is clean, dark-themed, and Arabic-RTL ready. This prototype was validated with five usability testers and directly informed our final requirements.

---

### SLIDE 6 — Two Primary Personas

Our user research consisted of **11 stakeholder interviews** and **68 survey responses**, giving us a 57% response rate.

From this, we identified two primary personas.

The first is **Noura Al-Rashidi** — a 31-year-old SME owner running a fashion boutique in Jeddah. Her goal is to grow her Instagram from 8K to 50K followers, posting five times per week in both Arabic and English. Her pain points: no Arabic-native tools, tools that are too expensive for SMEs, and no Snapchat scheduling. She fits our Starter Plan at SAR 189 per month in the Marketer role.

The second is **Mohammed Al-Zahrani** — a 28-year-old digital marketing manager at an agency in Riyadh. He manages over 8 brand clients and needs approval workflows, streamlined collaboration, and client-ready PDF reports. His pain point: he currently uses four disconnected tools. As he put it: *"If one platform could do what four of my current tools do, I would switch tomorrow."* He fits our Agency Plan at SAR 499 per month.

These two personas are the foundation for every requirement that follows.

---

### SLIDE 7 — User Stories: US-01 to US-15

We defined **15 user stories** that trace directly from our personas to our functional requirements.

The Must-have stories cover the core workflow:
- **US-01**: Register with Google OAuth or email, so the platform is secure — linked to FR-001.
- **US-02**: Create and manage workspaces, keeping clients separate — FR-002.
- **US-03**: Generate AI content in Arabic and English without manual translation — FR-003.
- **US-04**: Schedule posts to Instagram, X, Snapchat, and LinkedIn — FR-004.
- **US-05**: Connect social platform accounts so Tempo can publish on the user's behalf — FR-005.
- **US-06**: View an analytics dashboard per platform — FR-006.
- **US-07**: Export branded PDF performance reports — FR-007.
- **US-08**: Subscribe and manage billing — FR-008.

The Should-have stories add agency and collaborative features:
- **US-09** through **US-12**: Brand voice profiles, team invitations, approval workflows, and multi-client workspace management — covering FR-009 through FR-011.

Could-have includes AI-suggested posting times (**US-13**), and the final Must-haves are:
- **US-14**: Admin panel for platform management — FR-012.
- **US-15**: Arabic RTL interface with Hijri calendar — FR-003.

Every user story maps to a functional requirement, ensuring full traceability.

---

### SLIDE 8 — Four Core Use Cases

From our 15 user stories, we derived **four core use cases**.

**UC-01 — Manage Account and Workspace:** Register, authenticate, create workspaces, and manage team members and roles. Covers FR-001, FR-002, FR-005, FR-009, and FR-010. Actors: Marketer and Agency Manager.

**UC-02 — Create and Publish Content:** Generate AI bilingual drafts, schedule across platforms, and run the approval workflow before publishing. Covers FR-003, FR-004, FR-005, FR-009, and FR-011. Actors: Marketer, Agency Manager, and the Scheduler timer.

**UC-03 — Analyse Performance and Report:** View multi-platform analytics and export branded PDF client reports. Covers FR-006 and FR-007. Actors: Marketer and Agency Manager.

**UC-04 — Manage Subscription and Platform:** Select, upgrade, or cancel plans via HyperPay. Admin manages users and the platform. Covers FR-008 and FR-012. Actors: Marketer, Agency Manager, and Platform Administrator.

These four use cases cover the complete journey from onboarding to publishing to reporting. I'll now hand over to Mays for the system modelling.

---

## 🔵 MAYS — Slides 9 to 12

---

### SLIDE 9 — Use Case Diagram

*[Point to the diagram]*

Thank you, Reman.

This diagram shows all four use cases placed inside the Tempo system boundary, with their actors mapped to each one.

We have two human actors: the **Solo Marketer** — represented by Noura — and the **Agency Manager** — represented by Khalid. Both interact with all four use cases.

On the right side are the four external systems Tempo integrates with:
- The **Social Media Platform API** — Instagram, X, Snapchat, and LinkedIn — for publishing and analytics.
- The **AI Engine** — OpenAI GPT-4o — for content generation.
- The **PDF Generator** — for branded client reports.

The dashed "uses" arrows show the system delegating to these external services, while the solid arrows show the actors initiating each use case.

---

### SLIDE 10 — Context Diagram

The context diagram zooms out to show Tempo's boundaries at the system level.

On the left, we have **three human actors**: the Marketer (Noura), the Agency Manager (Mohammed), and the Platform Administrator who handles moderation and support.

On the right, Tempo integrates with **four external systems**:
- **Social Platforms** — Instagram, X, Snapchat, and LinkedIn
- **OpenAI GPT-4o** — for AI content generation
- **HyperPay** — for GCC-compliant billing and subscriptions
- **SendGrid** — for transactional email, including verification and notifications

Tempo itself runs on Next.js 14, Node.js, and PostgreSQL, hosted on **AWS Bahrain in the me-south-1 region** — specifically to satisfy PDPL data residency requirements.

---

### SLIDE 11 — UC-02: Create and Publish Content (Sequence Diagram)

This slide walks through the most critical use case in detail — UC-02: Create and Publish Content.

The sequence has **11 steps** across five components: the Marketer, the API Gateway, the Content AI service, the Scheduler, and the Social Platform.

1. The **Marketer** enters a prompt with their brand voice.
2. The system sends a **POST to /posts/generate** with JWT authentication.
3. The API Gateway calls **buildPrompt** with the brand voice and language parameters.
4. The Content AI makes a **GPT-4o call**, returning an Arabic-plus-English draft.
5. The draft is returned to the Marketer in under **10 seconds**.
6. The Marketer **reviews, edits, and sets a schedule**.
7. The post is submitted with status **IN_REVIEW**.
8. The Agency Manager **approves it**, patching the status to APPROVED.
9. The API Gateway **enqueues the post** with the scheduled timestamp.
10. At the scheduled time, the Scheduler **publishes to the Social Platform** using the stored access token.
11. The platform returns **200 OK** and the post status becomes PUBLISHED.

At the bottom, you can see the **state machine**: DRAFT → IN_REVIEW → APPROVED → SCHEDULED → PUBLISHED, with FAILED or CANCELLED on error. This directly maps to our system architecture.

---

### SLIDE 12 — 4-Layer Architecture

Finally, our system is structured in **four layers**.

**Layer 1 — Client:** The Marketer Web App and Admin Dashboard, both built with Next.js 14 and Tailwind CSS, delivered through Vercel Edge CDN with Arabic RTL and Hijri calendar support.

**Layer 2 — API Gateway and Services:** JWT authentication, rate limiting, Zod input validation, an Auth Service, the Content AI module for GPT-4o prompts, a Redis-backed Scheduler queue, an Analytics metric ingestion service, and a Report PDF renderer — plus HyperPay for billing.

**Layer 3 — Data on AWS Bahrain:** PostgreSQL 16 with 10 domain tables, Redis 7 for sessions, cache, and jobs, S3 Bahrain for media storage with AES-256 encryption, Elasticsearch for full-text search, a TimeSeries DB for high-resolution metrics, and AWS KMS for encryption key management.

**Layer 4 — External Services:** OpenAI GPT-4o, the Instagram Graph API, X API v2, Snapchat Business API, LinkedIn Marketing API, HyperPay, and SendGrid.

Every layer is hosted in AWS Bahrain — region me-south-1 — to maintain full PDPL compliance.

---

**[All three members stand together for Q&A]**

Thank you, Dr. Passent. We're happy to take any questions.

---

> **Timing guide (target ~15–18 minutes total):**
> - Ghaliah: ~6 minutes (slides 1–4)
> - Reman: ~6 minutes (slides 5–8)
> - Mays: ~5 minutes (slides 9–12)
> - Q&A: ~5 minutes

