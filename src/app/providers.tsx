"use client";

import type { ReactNode } from "react";
import { ToastProvider } from "@/components/Toast";
import { ReportsProvider } from "@/lib/reports/store";
import { StoreProvider } from "@/lib/store";

export function Providers({ children }: { children: ReactNode }) {
  return (
    <StoreProvider>
      <ToastProvider>
        {/* Module D: reports are also opened from a public share link, outside the signed-in pages */}
        <ReportsProvider>{children}</ReportsProvider>
      </ToastProvider>
    </StoreProvider>
  );
}
