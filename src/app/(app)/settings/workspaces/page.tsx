"use client";

/**
 * Screen 6 — Client Workspaces (FR-A03, UC-01 step 7, alt 7a)
 * Client list + create a new client (name, logo, language, two brand colours).
 * Agency users can create at least 10 client workspaces and switch between them.
 */
import { useState } from "react";
import { Alert } from "@/components/Alert";
import { WorkspaceLogo } from "@/components/Avatar";
import { Badge } from "@/components/Badge";
import { Button } from "@/components/Button";
import { Icon } from "@/components/Icon";
import { SettingsHeader } from "@/components/SettingsHeader";
import { useShell } from "@/components/ShellContext";
import { useToast } from "@/components/Toast";
import { WorkspaceModal } from "@/components/WorkspaceModals";
import { useTitle } from "@/components/useTitle";
import { canManage, connectedCount, currentWs, isAgency, visibleWs } from "@/lib/selectors";
import { useStore } from "@/lib/store";

export default function WorkspacesPage() {
  const { s, t, fmt, actions } = useStore();
  const { openNewClient } = useShell();
  const toast = useToast();
  useTitle(t("nav.workspaces"));
  const [editId, setEditId] = useState<string | null>(null);
  const list = visibleWs(s);
  const cur = currentWs(s);
  const manage = canManage(s);
  const agency = isAgency(s);
  const clients = list.filter((w) => !w.personal).length;
  const memberCount = (id: string) => s.members.filter((m) => m.ws === "all" || m.ws.includes(id)).length;

  const open = (id: string, name: string) => {
    const t0 = performance.now();
    actions.switchWorkspace(id);
    requestAnimationFrame(() => toast(`${t("ws.switched", { name })} · ${Math.round(performance.now() - t0)} ms`));
  };

  return (
    <>
      <SettingsHeader
        route="workspaces"
        sub={t("ws.sub")}
        actions={manage ? <Button variant="primary" icon="plus" onClick={openNewClient}>{t("ws.new")}</Button> : undefined}
      />
      {!agency && (
        <Alert icon="zap" title={t("lockf.ws")} className="mb-4" actions={<Button href="/settings/billing">{t("up.cta")}</Button>}>
          {t("up.ws")}
        </Alert>
      )}
      <p className="caption muted mb-3">{t("ws.count", { n: clients })}</p>
      <div className="ws-grid">
        {list.map((w) => (
          <div key={w.id} className="card ws-card">
            <div className="ws-band" style={{ background: `linear-gradient(90deg, ${w.c1}, ${w.c2})` }} />
            <div className="ws-main">
              <WorkspaceLogo ws={w} size="lg" />
              <div className="grow">
                <h3 className="h2">
                  <span dir="auto">{w.name}</span>
                  {w.personal && <Badge tone="info">{t("ws.personal")}</Badge>}
                  {w.id === cur.id && <Badge tone="success">{t("ws.current")}</Badge>}
                </h3>
                <p className="caption muted">{t("ws.created", { d: fmt.date(w.created) })}</p>
              </div>
            </div>
            <div className="ws-facts">
              <div><small className="caption">{t("ws.lang")}</small><strong className="body">{t(w.lang === "ar" ? "c.arabic" : "c.english")}</strong></div>
              <div><small className="caption">{t("ws.members")}</small><strong className="body"><Icon name="users" small />{agency ? memberCount(w.id) : 1}</strong></div>
              <div><small className="caption">{t("nav.accounts")}</small><strong className="body ltr">{connectedCount(s, w.id)} / 4</strong></div>
              <div><small className="caption">{t("ws.colors")}</small><strong className="body"><span className="swatch" style={{ background: w.c1 }} /><span className="swatch" style={{ background: w.c2 }} /></strong></div>
            </div>
            <div className="ws-foot">
              <Button disabled={w.id === cur.id} icon={w.id === cur.id ? "check" : undefined} onClick={() => open(w.id, w.name)}>
                {w.id === cur.id ? t("ws.opened") : t("ws.open")}
              </Button>
              {manage && <Button variant="ghost" icon="pen" onClick={() => setEditId(w.id)}>{t("ws.edit")}</Button>}
            </div>
          </div>
        ))}
        {manage && (
          <button type="button" className="ws-new" onClick={openNewClient}>
            <span>
              <span className="plus"><Icon name="plus" /></span>
              <span className="label">{t("ws.addCard")}</span><br />
              <span className="caption">{t("ws.addCardSub")}</span>
            </span>
          </button>
        )}
      </div>
      {editId && <WorkspaceModal id={editId} onClose={() => setEditId(null)} />}
    </>
  );
}
