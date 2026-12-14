"use client";

import { useToast } from "@/components/Toast";
import { daysLeft, shareUrl, SHARE_DAYS, useReports } from "@/lib/reports/store";
import { useStore } from "@/lib/store";

/** FR-D04: copy the report's link — the same one while it is valid, otherwise a new 7-day link. */
export function useShareReport() {
  const { t, fmt } = useStore();
  const reports = useReports();
  const toast = useToast();
  return async (id: string) => {
    const cur = reports.get(id)?.share;
    const sh = cur && daysLeft(cur.expires) > 0 ? cur : reports.share(id);
    if (!sh) return;
    const url = shareUrl(sh.token);
    try {
      await navigator.clipboard.writeText(url);
      toast(t("rep.copied", { d: fmt.days(daysLeft(sh.expires) || SHARE_DAYS) }));
    } catch {
      toast(`${t("rep.linkReady", { d: fmt.days(SHARE_DAYS) })} ${url}`);
    }
  };
}

/** PDF = the browser's print dialog ("Save as PDF"); the print styles hide the app frame. */
export function printReport(title: string) {
  const old = document.title;
  document.title = title;
  window.print();
  setTimeout(() => { document.title = old; }, 500);
}
