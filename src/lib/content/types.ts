/**
 * Module B (UC-02) types — owner: Mays.
 * SocialPlatform = the platforms a post can go to (Search Console is analytics only, FR-B05).
 */
import type { Platform as AnyPlatform } from "../types";
export type Platform = Exclude<AnyPlatform, "gsc">;

export type PostStatus = "draft" | "pending" | "scheduled" | "published" | "failed";

/** FR-B01: the four voices + both languages */
export type Dialect = "najdi" | "hijazi" | "msa" | "english" | "both";

/** Report §7.5: "playful Hijazi for a café, elegant MSA for a perfume brand" */
export type Tone = "playful" | "elegant";

/** Report §4: Ramadan, Eid, National Day, Founding Day · presentation slide 5: White Friday */
export type Occasion = "none" | "white_friday" | "ramadan" | "eid" | "national_day" | "founding_day";

/** UC-02: 8a token expired · 11a API error / rate limit after 3 retries · 11b Snapchat not yet approved */
export type PublishError = "token_expired" | "api_error" | "snapchat_not_approved";

export interface PostComment {
  author: string;
  text: string;
  at: string; // ISO
}

export interface Post {
  id: string;
  /** client workspace the post belongs to (FR-A03: one calendar per client) */
  ws: string;
  caption: string;
  platforms: Platform[];
  status: PostStatus;
  /** ISO time in UTC. Shown to users in Saudi time (AST). */
  scheduledAt?: string;
  dialect?: Dialect;
  hashtags: string[];
  /** FR-B03: engagement-potential score 0–100 */
  score?: number;
  author: string;
  createdAt: string;
  updatedAt: string;
  comments: PostComment[];
  /** English translation shown under an Arabic caption (presentation, slide 5) */
  translation?: string;
  /** Why publishing failed — UC-02 alternative flows 8a, 11a, 11b */
  errorCode?: PublishError;
  /** metrics of published posts (collected after publishing, UC-02 step 12) */
  reach?: number;
  /** % engagement rate — FR-B02 picks the 10 best posts by this */
  engagementRate?: number;
}

export interface Variant {
  id: string;
  text: string;
  /** English translation of an Arabic draft (slide 5 "English translation") */
  translation?: string;
  hashtags: string[];
  score: number;
  rating?: number;
}

export interface GenerateRequest {
  brief: string;
  dialect: Dialect;
  platforms: Platform[];
  tone: Tone;
  occasion: Occasion;
  /** FR-B02: the user's 10 best posts of the last 30 days, used as style examples */
  examples: string[];
  /** UC-02 alt. flow 4a: used when there are fewer than 5 past posts */
  brandStyleTemplate?: string;
}

export interface GenerateResponse {
  variants: Variant[];
  source: "ai" | "demo";
  /** true when the brand style template replaced past posts (alt. flow 4a) */
  usedTemplate: boolean;
  /** drafts withheld by the content filter and regenerated (alt. flow 5a) */
  filtered: number;
}
