import type { Platform } from "./types";

export const PLATFORMS: Platform[] = ["instagram", "snapchat", "x"];

/** Caption length limit per platform (FR-B04: live count against each limit). */
export const CAPTION_LIMIT: Record<Platform, number> = {
  instagram: 2200,
  snapchat: 250,
  x: 280,
};

export const PLATFORM_LABEL: Record<Platform | "gsc", string> = {
  instagram: "Instagram",
  snapchat: "Snapchat",
  x: "X",
  gsc: "Search Console",
};

/** Characters as the platforms count them (emoji = 1). */
export function charCount(text: string): number {
  return Array.from(text).length;
}

export function fullCaption(text: string, hashtags: string[]): string {
  return hashtags.length ? `${text.trim()}\n\n${hashtags.join(" ")}` : text.trim();
}

/** Platforms whose limit the caption exceeds. */
export function overLimit(text: string, platforms: Platform[]): Platform[] {
  const n = charCount(text);
  return platforms.filter((p) => n > CAPTION_LIMIT[p]);
}
