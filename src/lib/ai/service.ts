import type { GenerateRequest, GenerateResponse } from "../content/types";
import { AnthropicGateway, DemoGateway, type AiGateway } from "./gateway";
import { STRATEGIES } from "./strategies";

/**
 * ContentStudioService — report §13: picks the dialect strategy at runtime, asks the AI gateway
 * for 3 drafts within 10 s, post-processes them and ranks them by score (FR-B01, FR-B03, NFR-02).
 */
/**
 * UC-02 step 5 / alt. flow 5a — the content filter. A draft that is empty or contains one of these
 * terms is withheld and regenerated. The list is per agency policy; add terms here (or load per client).
 */
export const UNSUITABLE_TERMS: string[] = [];
const isUnsuitable = (text: string) => !text.trim() || UNSUITABLE_TERMS.some((w) => text.toLowerCase().includes(w.toLowerCase()));

export class ContentStudioService {
  constructor(private readonly primary: AiGateway, private readonly fallback: AiGateway) {}

  async generateDrafts(req: GenerateRequest): Promise<GenerateResponse> {
    const strategy = STRATEGIES[req.dialect]; // chosen at runtime
    const prompt = strategy.buildPrompt(req);
    const opts = { variants: 3, timeoutMs: 10000 };

    let gateway = this.primary;
    let drafts;
    try {
      drafts = await gateway.complete(prompt, req, opts);
    } catch (err) {
      // UC-02 alt. flow 4b: provider does not answer within 10 s → retry once with the fallback provider.
      console.error(`[ContentStudio] ${gateway.name} failed, using fallback:`, err);
      gateway = this.fallback;
      drafts = await gateway.complete(prompt, req, opts);
    }

    // Alt. flow 5a: withhold unsuitable drafts and regenerate them (once).
    let kept = drafts.filter((d) => !isUnsuitable(d.text));
    const filtered = drafts.length - kept.length;
    if (filtered > 0) {
      const again = await gateway.complete(prompt, req, { ...opts, variants: filtered }).catch(() => []);
      kept = kept.concat(again.filter((d) => !isUnsuitable(d.text)));
    }

    const variants = kept
      .map((d, i) => ({ ...d, id: `${gateway.name}-${Date.now()}-${i}`, text: strategy.postProcess(d.text) }))
      .sort((a, b) => b.score - a.score); // FR-B03: ranked highest first

    return { variants, source: gateway.name, usedTemplate: req.examples.length < 5, filtered };
  }
}

export function createContentStudio(): ContentStudioService {
  const key = process.env.ANTHROPIC_API_KEY;
  const demo = new DemoGateway();
  const primary = key ? new AnthropicGateway(key, process.env.ANTHROPIC_MODEL || "claude-haiku-5-5") : demo;
  return new ContentStudioService(primary, demo);
}
