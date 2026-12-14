import type { GenerateRequest, Variant } from "../content/types";

/**
 * AiGateway — report §12.5 (Component diagram: "AI Gateway") and NFR-11:
 * the LLM provider sits behind one interface so it can be swapped without touching other modules.
 */
export interface AiGateway {
  readonly name: "ai" | "demo";
  complete(prompt: string, req: GenerateRequest, opts: { variants: number; timeoutMs: number }): Promise<Omit<Variant, "id">[]>;
}

/** Commercial LLM API (Anthropic). Used only when ANTHROPIC_API_KEY is set on the server. */
export class AnthropicGateway implements AiGateway {
  readonly name = "ai" as const;
  constructor(private readonly key: string, private readonly model: string) {}

  async complete(prompt: string, _req: GenerateRequest, opts: { variants: number; timeoutMs: number }) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), opts.timeoutMs); // NFR-02: 10 s
    try {
      const res = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        signal: controller.signal,
        headers: { "content-type": "application/json", "x-api-key": this.key, "anthropic-version": "2023-06-01" },
        body: JSON.stringify({ model: this.model, max_tokens: 1500, messages: [{ role: "user", content: prompt }] }),
      });
      if (!res.ok) throw new Error(`AI provider returned ${res.status}`);
      const data = (await res.json()) as { content: { type: string; text?: string }[] };
      const text = data.content.find((c) => c.type === "text")?.text ?? "";
      const json = JSON.parse(text.slice(text.indexOf("{"), text.lastIndexOf("}") + 1)) as { variants: Omit<Variant, "id">[] };
      return json.variants.slice(0, opts.variants).map((v) => ({
        text: String(v.text ?? ""),
        translation: v.translation ? String(v.translation) : undefined,
        hashtags: Array.isArray(v.hashtags) ? v.hashtags.map(String) : [],
        score: Math.max(0, Math.min(100, Math.round(Number(v.score) || 0))),
      }));
    } finally {
      clearTimeout(timer);
    }
  }
}

/* ---------------- Demo provider ----------------
 * Works offline so the team can build and present without an API key.
 * It also acts as the fallback provider of UC-02 alternative flow 4b.
 */

const HOOKS = {
  najdi: ["يا هلا والله!", "لا يفوتك!", "الحين وقتها!"],
  hijazi: ["يا جماعة الخير!", "مرّة حلو!", "لا تفوّتوها!"],
  msa: ["لا تفوّت الفرصة:", "خبر سار:", "حان الوقت:"],
  english: ["Don't miss this:", "Big news!", "It's time:"],
};
const CTAS = {
  najdi: ["اطلب الحين قبل لا يخلص", "فعّل التنبيهات عشان توصلك العروض أول بأول", "الحق على العرض"],
  hijazi: ["اطلبوا دحين قبل ما يخلص", "فعّلوا التنبيهات عشان تكونوا أول ناس", "الحقوا العرض"],
  msa: ["اطلب الآن.", "فعّل التنبيهات ليصلك كل جديد.", "سارع بالاستفادة من العرض."],
  english: ["Order now.", "Turn on notifications to be first.", "Grab the deal."],
};
const EMOJI = { playful: [" 🔥", " 🎉", " 😍"], elegant: [" ✨", "", " 🤍"] };
const TAGS: Record<GenerateRequest["occasion"], [string, string]> = {
  none: ["", ""],
  white_friday: ["#الجمعة_البيضاء", "#WhiteFriday"],
  ramadan: ["#رمضان", "#Ramadan"],
  eid: ["#العيد", "#Eid"],
  national_day: ["#اليوم_الوطني_السعودي", "#SaudiNationalDay"],
  founding_day: ["#يوم_التأسيس", "#FoundingDay"],
};

function hash(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return Math.abs(h);
}

/** English body when the brief is written in Arabic (the demo provider cannot translate free text). */
const OCCASION_EN: Record<GenerateRequest["occasion"], string> = {
  none: "New deals are waiting for you",
  white_friday: "White Friday is almost here! Build your wishlist now", // presentation, slide 5
  ramadan: "Everything for your Ramadan table",
  eid: "Eid is around the corner — get ready",
  national_day: "Celebrate Saudi National Day with special offers",
  founding_day: "Celebrating Founding Day with a heritage-inspired collection",
};

function compose(dialect: keyof typeof HOOKS, req: GenerateRequest, i: number) {
  const arabicBrief = /[\u0600-\u06FF]/.test(req.brief);
  const body = dialect === "english" && arabicBrief ? OCCASION_EN[req.occasion] : req.brief.trim().replace(/[.!؟?]+$/, "");
  const tone = req.tone;
  return `${HOOKS[dialect][i % 3]} ${body}${EMOJI[tone][i % 3]}\n${CTAS[dialect][(i + 1) % 3]}`;
}

export class DemoGateway implements AiGateway {
  readonly name = "demo" as const;
  async complete(_prompt: string, req: GenerateRequest, opts: { variants: number }) {
    await new Promise((r) => setTimeout(r, 1200));
    const seed = hash(req.brief + req.dialect + req.tone + req.occasion + Date.now());
    const [arTag, enTag] = TAGS[req.occasion];
    return Array.from({ length: opts.variants }, (_, i) => {
      const k = i + (seed % 3);
      const score = 58 + ((seed >> (i * 5)) % 38);
      if (req.dialect === "english") return { text: compose("english", req, k), hashtags: enTag ? [enTag] : [], score };
      const dialect = req.dialect === "both" ? "hijazi" : req.dialect;
      return {
        text: compose(dialect, req, k),
        translation: req.dialect === "both" ? compose("english", req, k) : undefined,
        hashtags: [arTag, req.dialect === "both" ? enTag : ""].filter(Boolean),
        score,
      };
    });
  }
}
