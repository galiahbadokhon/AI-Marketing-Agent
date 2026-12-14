"use client";

/**
 * Screen 7 — Team & Roles (FR-A04, UC-01 step 8, alt 8a)
 * Invite a member by email and choose Admin, Editor or Viewer per workspace;
 * resend an invitation that expired after 7 days.
 */
import { useState } from "react";
import { Avatar, WorkspaceLogo } from "@/components/Avatar";
import { Badge } from "@/components/Badge";
import { Button } from "@/components/Button";
import { Card } from "@/components/Card";
import { Icon } from "@/components/Icon";
import { ConfirmModal, Modal } from "@/components/Modal";
import { SettingsHeader } from "@/components/SettingsHeader";
import { FieldError, TextField } from "@/components/TextField";
import { useToast } from "@/components/Toast";
import { useTitle } from "@/components/useTitle";
import { DAY, INVITE_MS } from "@/lib/constants";
import { isEmail } from "@/lib/format";
import { canManage, currentWs, getWs, isAgency, isExpired } from "@/lib/selectors";
import { useStore } from "@/lib/store";
import type { Member, Role } from "@/lib/types";

const ASSIGNABLE: Exclude<Role, "owner">[] = ["admin", "editor", "viewer"];

/** Who can do what — UC-01 (Owner/Admin manage the account), UC-02 (editors draft, managers approve), UC-03/04 (viewers read). */
const MATRIX: [string, string][] = [
  ["mx.billing", "OA"], ["mx.ws", "OA"], ["mx.invite", "OA"], ["mx.connect", "OA"],
  ["mx.content", "OAE"], ["mx.approve", "OA"], ["mx.view", "OAEV"],
];

export default function TeamPage() {
  const { s, t, fmt, actions } = useStore();
  const toast = useToast();
  useTitle(t("nav.team"));
  const [inviteOpen, setInviteOpen] = useState(false);
  const [removing, setRemoving] = useState<Member | null>(null);
  const [q, setQ] = useState("");
  const manage = canManage(s);

  const matrix = (
    <Card title={t("mx.title")} sub={t("mx.sub")} flush>
      <div className="table-wrap">
        <table className="table matrix body">
          <thead><tr className="caption"><th>{t("mx.action")}</th>{(["owner", "admin", "editor", "viewer"] as Role[]).map((r) => <th key={r}>{t(`role.${r}`)}</th>)}</tr></thead>
          <tbody>
            {MATRIX.map(([k, who]) => (
              <tr key={k}>
                <td>{t(k)}</td>
                {["O", "A", "E", "V"].map((c) => who.includes(c)
                  ? <td key={c} className="yes"><Icon name="check" /><span className="sr-only">{t("mx.yes")}</span></td>
                  : <td key={c} className="no">—<span className="sr-only">{t("mx.no")}</span></td>)}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  );

  if (!isAgency(s)) {
    return (
      <>
        <SettingsHeader route="team" sub={t("tm.sub")} />
        <div className="stack">
          <Card className="placeholder">
            <div className="big-icon tone-info"><Icon name="users" /></div>
            <h2 className="h2">{t("lockf.team")}</h2>
            <p className="body">{t("up.team")}</p>
            <div className="mt-5"><Button variant="primary" icon="zap" href="/settings/billing">{t("bi.upgrade", { plan: t("plan.agency") })}</Button></div>
          </Card>
          {matrix}
        </div>
      </>
    );
  }

  const active = s.members.filter((m) => m.status === "active").length;
  const pending = s.members.length - active;
  const query = q.trim().toLowerCase();
  const rows = s.members.filter((m) => !query || `${m.name} ${m.email}`.toLowerCase().includes(query));

  const status = (m: Member) => {
    if (m.status === "active") return <Badge tone="success" dot>{t("tm.active")}</Badge>;
    if (isExpired(m)) return <Badge tone="danger" dot>{t("tm.expired")}</Badge>;
    const left = Math.max(1, Math.ceil(((m.invitedAt ?? 0) + INVITE_MS - Date.now()) / DAY));
    return <Badge tone="warning" dot>{t("tm.pending", { d: fmt.days(left) })}</Badge>;
  };

  return (
    <>
      <SettingsHeader
        route="team"
        sub={t("tm.sub")}
        actions={manage ? <Button variant="primary" icon="plus" onClick={() => setInviteOpen(true)}>{t("tm.invite")}</Button> : undefined}
      />
      <div className="stack">
        <Card
          title={t("nav.team")}
          sub={t("tm.counts", { a: active, p: pending })}
          flush
          action={
            <div className="input-wrap">
              <input className="input body" id="team-search" dir="auto" placeholder={t("tm.searchPh")} aria-label={t("tm.searchPh")} value={q} onChange={(e) => setQ(e.target.value)} />
              <span className="input-btn input-icon"><Icon name="search" small /></span>
            </div>
          }
        >
          <div className="table-wrap">
            <table className="table body">
              <thead><tr className="caption"><th>{t("tm.member")}</th><th>{t("tm.role")}</th><th>{t("tm.workspaces")}</th><th>{t("tm.status")}</th><th /></tr></thead>
              <tbody>
                {rows.map((m) => (
                  <tr key={m.id}>
                    <td>
                      <div className="who">
                        <Avatar name={m.name} email={m.email} self={m.me} />
                        <div>
                          <span className="label">{m.name || <span className="ltr">{m.email}</span>}</span>
                          {m.me && <> <Badge>{t("tm.you")}</Badge></>}
                          {m.name && <span className="who-sub caption ltr">{m.email}</span>}
                        </div>
                      </div>
                    </td>
                    <td>
                      {m.role === "owner" || !manage
                        ? <span className={`role-pill caption ${m.role}`}>{m.role === "owner" && <Icon name="star" small />}{t(`role.${m.role}`)}</span>
                        : (
                          <select className="select body" aria-label={t("tm.role")} value={m.role} onChange={(e) => {
                            const r = e.target.value as Role;
                            actions.changeRole(m.id, r);
                            toast(t("tm.roleChanged", { n: m.name || m.email, r: t(`role.${r}`) }));
                          }}>
                            {ASSIGNABLE.map((r) => <option key={r} value={r}>{t(`role.${r}`)}</option>)}
                          </select>
                        )}
                    </td>
                    <td>
                      {m.ws === "all"
                        ? <span className="ws-chip caption"><Icon name="briefcase" small />{t("tm.allWs")}</span>
                        : <div className="ws-chips">{m.ws.map((id) => getWs(s, id)).filter((w) => !!w).map((w) => <span key={w.id} className="ws-chip caption"><WorkspaceLogo ws={w} size="sm" />{w.name}</span>)}</div>}
                    </td>
                    <td>{status(m)}</td>
                    <td className="actions">
                      {m.role !== "owner" && manage && (
                        <>
                          {m.status === "pending" && <Button variant="ghost" icon="send" iconDir onClick={() => { actions.resendInvite(m.id); toast(t("tm.resent", { e: m.email })); }}>{t("tm.resend")}</Button>}
                          <Button variant="ghost" dangerGhost icon="trash" aria-label={m.status === "pending" ? t("tm.cancelInvite") : t("tm.remove")} title={m.status === "pending" ? t("tm.cancelInvite") : t("tm.remove")} onClick={() => setRemoving(m)} />
                        </>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {rows.length === 0 && <div className="empty-small body">{t("tm.noResults")}</div>}
          </div>
        </Card>
        {matrix}
      </div>

      {inviteOpen && <InviteModal onClose={() => setInviteOpen(false)} />}
      {removing && (
        <ConfirmModal
          title={removing.status === "pending" ? t("tm.cancelInvite") : t("tm.removeTitle", { n: removing.name || removing.email })}
          confirmLabel={removing.status === "pending" ? t("tm.cancelInvite") : t("tm.remove")}
          onClose={() => setRemoving(null)}
          onConfirm={() => { actions.removeMember(removing.id); toast(t("tm.removed", { n: removing.name || removing.email })); setRemoving(null); }}
        >
          <div className="row">
            <Avatar name={removing.name} email={removing.email} />
            <p className="grow">{t("tm.removeBody", { n: removing.name || removing.email })}</p>
          </div>
        </ConfirmModal>
      )}
    </>
  );
}

function InviteModal({ onClose }: { onClose: () => void }) {
  const { s, t, actions } = useStore();
  const toast = useToast();
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<Exclude<Role, "owner">>("editor");
  const [ws, setWs] = useState<string[]>([currentWs(s).id]);
  const [err, setErr] = useState<Record<string, string>>({});

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const er: Record<string, string> = {};
    const em = email.trim();
    if (!em) er.email = "err.required";
    else if (!isEmail(em)) er.email = "err.email";
    if (!ws.length) er.ws = "in.noWs";
    setErr(er);
    if (Object.keys(er).length) return;
    if (actions.invite(em, role, ws) === "dupe") { setErr({ email: "in.dupe" }); return; }
    onClose();
    toast(t("in.sent", { e: em }));
  };

  return (
    <Modal
      title={t("in.title")}
      sub={t("in.sub")}
      onClose={onClose}
      footer={<>
        <Button onClick={onClose}>{t("c.cancel")}</Button>
        <Button variant="primary" type="submit" form="invite-form" icon="send" iconDir>{t("in.send")}</Button>
      </>}
    >
      <form id="invite-form" onSubmit={submit} noValidate>
        <TextField id="in-email" type="email" label={t("in.email")} value={email} onChange={(v) => { setEmail(v); setErr((x) => ({ ...x, email: "" })); }} error={err.email} placeholder="name@company.sa" />
        <div className="field">
          <span className="field-label label">{t("in.role")}</span>
          <div className="role-options" role="radiogroup">
            {ASSIGNABLE.map((r) => (
              <label key={r} className={`role-opt ${role === r ? "active" : ""}`}>
                <input type="radio" name="in-role" value={r} checked={role === r} onChange={() => setRole(r)} />
                <span><span className="label">{t(`role.${r}`)}</span><span className="role-desc caption">{t(`role.${r}.d`)}</span></span>
              </label>
            ))}
          </div>
        </div>
        <div className="field m-0">
          <span className="field-label label">{t("in.ws")}</span>
          <div className="ws-checks">
            {s.workspaces.map((w) => (
              <label key={w.id} className="ws-check body">
                <input type="checkbox" checked={ws.includes(w.id)} onChange={(e) => { setWs((x) => (e.target.checked ? [...x, w.id] : x.filter((i) => i !== w.id))); setErr((x) => ({ ...x, ws: "" })); }} />
                <WorkspaceLogo ws={w} size="sm" />
                <span className="grow">{w.name}</span>
                {w.personal && <Badge tone="info">{t("ws.personal")}</Badge>}
              </label>
            ))}
          </div>
          <p className="caption muted">{t("in.wsHint")}</p>
          <FieldError error={err.ws} />
        </div>
      </form>
    </Modal>
  );
}
