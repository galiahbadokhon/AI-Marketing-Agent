import type { Dialect, GenerateRequest } from "../content/types";

/**
 * Strategy pattern — report §13 (Design Patterns), "DialectStrategy".
 * Each dialect builds its own prompt and post-processes the AI text with its own glossary,
 * because "one Arabic prompt is not enough; Tempo uses a separate strategy per dialect" (report, Table 1, MADAR).
 */
export interface DialectStrategy {
  /** Language instruction used in the prompt. */
  readonly language: string;
  buildPrompt(req: GenerateRequest): string;
  postProcess(text: string): string;
}

/** Replace formal (MSA) words with the dialect's everyday words. */
function replaceFormalTerms(text: string, glossary: Record<string, string>): string {
  return Object.entries(glossary).reduce((t, [formal, local]) => t.split(formal).join(local), text);
}

const NAJDI_GLOSSARY: Record<string, string> = { "الآن": "الحين", "لماذا": "ليش", "ماذا": "وش", "جداً": "مرّة", "لا تفوّت": "لا يفوتك" };
const HIJAZI_GLOSSARY: Record<string, string> = { "الآن": "دحين", "لماذا": "ليش", "ماذا": "إيش", "جداً": "مرّة", "لا تفوّت": "لا تفوّتها" };

const OCCASION_NAME: Record<GenerateRequest["occasion"], string> = {
  none: "none",
  white_friday: "White Friday",
  ramadan: "Ramadan",
  eid: "Eid",
  national_day: "Saudi National Day",
  founding_day: "Founding Day",
};

const LIMITS = { instagram: 2200, snapchat: 250, x: 280 } as const;

/** Shared prompt shape, following the report's NajdiStrategy.buildPrompt example. */
function prompt(language: string, req: GenerateRequest, withTranslation: boolean): string {
  const maxLen = Math.min(...req.platforms.map((p) => LIMITS[p]));
  // FR-B02: the 10 best posts of the last 30 days; alt. flow 4a: brand style template if fewer than 5.
  const style =
    req.examples.length >= 5
      ? `Follow the style of these top posts:\n${req.examples.slice(0, 10).join("\n")}`
      : `Follow this brand style: ${req.brandStyleTemplate ?? "short, friendly, one call to action"}`;
  return [
    `Write 3 ${req.platforms.join(" / ")} captions in ${language}. Tone: ${req.tone}. Occasion: ${OCCASION_NAME[req.occasion]}.`,
    `Brief: """${req.brief}"""`,
    `Each caption, including hashtags, must be at most ${maxLen} characters.`,
    style,
    `For each caption give 1–3 hashtags and an engagement-potential score from 0 to 100 (FR-B03).`,
    withTranslation ? `Also give an English translation of each caption.` : ``,
    `Reply with JSON only: {"variants":[{"text":"...","hashtags":["#..."],"score":0${withTranslation ? ',"translation":"..."' : ""}}]}`,
  ]
    .filter(Boolean)
    .join("\n");
}

export class NajdiStrategy implements DialectStrategy {
  readonly language = "Saudi Najdi dialect";
  buildPrompt(req: GenerateRequest) {
    return prompt(this.language, req, true);
  }
  postProcess(text: string) {
    return replaceFormalTerms(text, NAJDI_GLOSSARY);
  }
}

export class HijaziStrategy implements DialectStrategy {
  readonly language = "Saudi Hijazi dialect";
  buildPrompt(req: GenerateRequest) {
    return prompt(this.language, req, true);
  }
  postProcess(text: string) {
    return replaceFormalTerms(text, HIJAZI_GLOSSARY);
  }
}

export class MsaStrategy implements DialectStrategy {
  readonly language = "Modern Standard Arabic";
  buildPrompt(req: GenerateRequest) {
    return prompt(this.language, req, true);
  }
  postProcess(text: string) {
    return text;
  }
}

export class EnglishStrategy implements DialectStrategy {
  readonly language = "English";
  buildPrompt(req: GenerateRequest) {
    return prompt(this.language, req, false);
  }
  postProcess(text: string) {
    return text;
  }
}

/** FR-B01 "both Arabic and English": a Hijazi caption with its English translation (presentation, slide 5). */
export class BilingualStrategy extends HijaziStrategy {
  override readonly language = "Saudi Hijazi dialect";
}

export const STRATEGIES: Record<Dialect, DialectStrategy> = {
  najdi: new NajdiStrategy(),
  hijazi: new HijaziStrategy(),
  msa: new MsaStrategy(),
  english: new EnglishStrategy(),
  both: new BilingualStrategy(),
};
