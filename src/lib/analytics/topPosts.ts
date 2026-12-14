/**
 * Top posts come from Module B: the posts the Publish Worker marked "published" in the
 * current workspace, with the reach and engagement rate collected after publishing (UC-02 step 12).
 */
import type { Platform } from "../content/types";

export interface TopPost {
  id: string;
  caption: string;
  platforms: Platform[];
  reach: number;
  /** engagement rate, % */
  er: number;
  /** interactions = reach × engagement rate */
  engagement: number;
  /** FR-B03 engagement-potential score */
  score: number;
  at: number;
}

interface PostLike { id: string; caption: string; platforms: Platform[]; status: string; scheduledAt?: string; reach?: number; engagementRate?: number; score?: number }

/** Published posts in the last `days` days (or between from/to), best first. */
export function topPosts(posts: PostLike[], from: number, to: number, limit = 5): TopPost[] {
  return posts
    .filter((p) => p.status === "published" && p.scheduledAt && p.reach)
    .map((p) => {
      const at = new Date(p.scheduledAt!).getTime();
      const er = p.engagementRate ?? 0;
      return { id: p.id, caption: p.caption, platforms: p.platforms, reach: p.reach ?? 0, er, engagement: Math.round(((p.reach ?? 0) * er) / 100), score: p.score ?? 0, at };
    })
    .filter((p) => p.at >= from && p.at <= to)
    .sort((a, b) => b.score - a.score || b.engagement - a.engagement)
    .slice(0, limit);
}
