"use client";

import type { PostStatus } from "@/lib/content/types";
import { useStore } from "@/lib/store";
import { Badge } from "./Badge";

/**
 * StatusBadge — Design System §04 (owner: Mays). Where a post is in its life.
 * Colours are fixed (Design System §01, "Post status colours").
 */
const TONE = { draft: "neutral", pending: "warning", scheduled: "info", published: "success", failed: "danger" } as const;

export function StatusBadge({ status }: { status: PostStatus }) {
  const { t } = useStore();
  return (
    <Badge tone={TONE[status]} dot>
      {t(`status.${status}`)}
    </Badge>
  );
}
