import { NextResponse } from "next/server";
import { createContentStudio } from "@/lib/ai/service";
import type { GenerateRequest } from "@/lib/content/types";

/**
 * POST /api/generate — UC-02 steps 3–5.
 * With ANTHROPIC_API_KEY in .env.local the drafts come from the AI provider; otherwise from the demo provider.
 */

const DIALECTS = ["najdi", "hijazi", "msa", "english", "both"];
const TONES = ["playful", "elegant"];
const OCCASIONS = ["none", "white_friday", "ramadan", "eid", "national_day", "founding_day"];
const PLATFORMS = ["instagram", "snapchat", "x"];

function validate(body: unknown): GenerateRequest | string {
  const b = (body ?? {}) as Partial<GenerateRequest>;
  if (typeof b.brief !== "string" || !b.brief.trim()) return "brief is required";
  if (Array.from(b.brief).length > 500) return "brief must be 500 characters or fewer"; // UC-02 step 2
  if (!Array.isArray(b.platforms) || b.platforms.length === 0 || !b.platforms.every((p) => PLATFORMS.includes(p))) return "choose at least one platform";
  if (!DIALECTS.includes(b.dialect as string)) return "unknown dialect";
  if (!TONES.includes(b.tone as string)) return "unknown tone";
  if (!OCCASIONS.includes(b.occasion as string)) return "unknown occasion";
  return {
    brief: b.brief.trim(),
    dialect: b.dialect!,
    platforms: b.platforms,
    tone: b.tone!,
    occasion: b.occasion!,
    examples: Array.isArray(b.examples) ? b.examples.map(String).slice(0, 10) : [],
    brandStyleTemplate: typeof b.brandStyleTemplate === "string" ? b.brandStyleTemplate : undefined,
  };
}

export async function POST(request: Request) {
  const parsed = validate(await request.json().catch(() => null));
  if (typeof parsed === "string") return NextResponse.json({ error: parsed }, { status: 400 });
  try {
    return NextResponse.json(await createContentStudio().generateDrafts(parsed));
  } catch (err) {
    console.error("[generate]", err);
    return NextResponse.json({ error: "generation failed" }, { status: 502 });
  }
}
