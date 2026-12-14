"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState, type ReactNode } from "react";
import { AppShell } from "@/components/AppShell";
import { ContentProvider } from "@/lib/content/store";
import { ShellCtx } from "@/components/ShellContext";
import { UpgradeModal, WorkspaceModal } from "@/components/WorkspaceModals";
import { isAgency } from "@/lib/selectors";
import { useStore } from "@/lib/store";

export default function AppGroupLayout({ children }: { children: ReactNode }) {
  const { s } = useStore();
  const router = useRouter();
  const [modal, setModal] = useState<null | "new" | "upgrade">(null);

  useEffect(() => { if (!s.session) router.replace("/login"); }, [s.session, router]);

  // Agency plan only; otherwise offer the upgrade (UC-01 alt 7a).
  const openNewClient = useCallback(() => setModal(isAgency(s) ? "new" : "upgrade"), [s]);

  if (!s.session) return null;
  return (
    <ShellCtx.Provider value={{ openNewClient }}>
      <ContentProvider>
        <AppShell onNewClient={openNewClient}>{children}</AppShell>
      </ContentProvider>
      {modal === "new" && <WorkspaceModal id={null} onClose={() => setModal(null)} />}
      {modal === "upgrade" && <UpgradeModal kind="ws" onClose={() => setModal(null)} />}
    </ShellCtx.Provider>
  );
}
