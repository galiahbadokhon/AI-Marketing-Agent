"use client";

/**
 * Screen 4 — Connected Accounts (FR-A02, FR-A05)
 * Connect Instagram, X, Snapchat and Google Search Console through OAuth 2.0
 * (UC-01 step 6), handle a failed OAuth (alt 6a) and revoke a connection (alt 6b).
 */
import { Fragment, useState } from "react";
import { Alert } from "@/components/Alert";
import { Badge } from "@/components/Badge";
import { Button } from "@/components/Button";
import { Card } from "@/components/Card";
import { Icon } from "@/components/Icon";
import { ConfirmModal, Modal } from "@/components/Modal";
import { PlatformChip } from "@/components/PlatformChip";
import { SettingsHeader } from "@/components/SettingsHeader";
import { useToast } from "@/components/Toast";
import { useTitle } from "@/components/useTitle";
import { PLATFORMS } from "@/lib/constants";
import { slug } from "@/lib/format";
import { canManage, connectedCount, currentWs } from "@/lib/selectors";
import { useStore } from "@/lib/store";
import type { Connection, Platform } from "@/lib/types";

type OAuthStep = "intro" | "consent" | "confirming" | "failed";

export default function ConnectedAccountsPage() {
  const { s, t, fmt, actions } = useStore();
  const toast = useToast();
  useTitle(t("nav.accounts"));
  const ws = currentWs(s);
  const acc = s.accounts[ws.id] ?? {};
  const n = connectedCount(s, ws.id);
  const manage = canManage(s);
  const [oauth, setOauth] = useState<{ p: Platform; step: OAuthStep } | null>(null);
  const [revoke, setRevoke] = useState<Platform | null>(null);

  const platformCard = (p: Platform, a: Connection | undefined) => (
    <Card flush className="platform">
      <div className="pf-top">
        <div className="grow">
          <div className="row-between">
            <PlatformChip p={p} />
            {a
              ? a.syncing ? <Badge tone="info" dot>{t("ac.syncing")}</Badge> : <Badge tone="success" dot>{t("ac.connected")}</Badge>
              : <Badge>{t("ac.notConnected")}</Badge>}
          </div>
          <p className="body muted mt-2">{t(`pf.${p}.d`)}</p>
        </div>
      </div>
      <div className="pf-meta caption">
        {a ? (
          <>
            <div><Icon name={p === "gsc" ? "globe" : "user"} small /><span>{t(p === "gsc" ? "ac.property" : "ac.account")}:</span> <b className="ltr">{a.handle}</b></div>
            <div><Icon name="link" small /><span>{t("ac.since", { d: fmt.date(a.since) })}</span></div>
            <div><Icon name="refresh" small /><span>{a.syncing || !a.lastSync ? t("ac.firstSync") : t("ac.lastSync", { t: fmt.rel(a.lastSync) })}</span></div>
          </>
        ) : (
          <>
            <div><Icon name="clock" small /><span>{t("ac.firstSync")}</span></div>
            {p === "snapchat" && <div className="pf-note tone-warning"><Icon name="info" small /><span>{t("ac.snapApproval")}</span></div>}
          </>
        )}
      </div>
      <div className="pf-foot">
        {p === "gsc" ? <Badge>{t("ac.readOnly")}</Badge> : <span className="caption muted">{t("pf.oauth")}</span>}
        {manage && (a
          ? <Button variant="danger" icon="x" onClick={() => setRevoke(p)}>{t("ac.revoke")}</Button>
          : <Button icon="link" onClick={() => setOauth({ p, step: "intro" })}>{t("ac.connect")}</Button>)}
      </div>
    </Card>
  );

  return (
    <>
      <SettingsHeader route="accounts" sub={t("ac.sub", { ws: ws.name })} />
      <div className="stack">
        <Card>
          <div className="progress-card">
            <div>
              <span className="h2">{t("ac.progress", { n })}</span>
              <p className="caption muted">{n === 4 ? t("ac.allDone") : t("ac.progressHint")}</p>
            </div>
            <div className="progress" role="progressbar" aria-valuemin={0} aria-valuemax={4} aria-valuenow={n}><i style={{ width: `${(n / 4) * 100}%` }} /></div>
          </div>
        </Card>
        <Alert icon="shieldCheck">{t("ac.security")}</Alert>
        {!manage && <Alert tone="warning" icon="lock">{t("ac.noPerm")}</Alert>}
        <div className="platform-grid">
          {PLATFORMS.map((p) => <Fragment key={p}>{platformCard(p, acc[p])}</Fragment>)}
        </div>
      </div>

      {oauth && (
        <OAuthModal
          p={oauth.p}
          step={oauth.step}
          wsName={ws.name}
          email={s.user.email}
          setStep={(step) => setOauth({ ...oauth, step })}
          onClose={() => setOauth(null)}
          onAllow={(handle) => {
            setOauth({ ...oauth, step: "confirming" });
            setTimeout(() => {
              actions.connect(ws.id, oauth.p, handle);
              setOauth(null);
              toast(t("oa.success", { p: t(`pf.${oauth.p}`) }));
            }, 1600);
          }}
          onSupport={() => { setOauth(null); toast(t("oa.supportMsg")); }}
        />
      )}

      {revoke && (
        <ConfirmModal
          title={t("rv.title", { p: t(`pf.${revoke}`) })}
          confirmLabel={t("rv.confirm")}
          onClose={() => setRevoke(null)}
          onConfirm={() => { actions.revoke(ws.id, revoke); toast(t("rv.done", { p: t(`pf.${revoke}`) })); setRevoke(null); }}
        >
          <p>{t("rv.body", { p: t(`pf.${revoke}`), ws: ws.name })}</p>
        </ConfirmModal>
      )}
    </>
  );
}

function OAuthModal(props: {
  p: Platform; step: OAuthStep; wsName: string; email: string;
  setStep: (s: OAuthStep) => void; onClose: () => void; onAllow: (handle: string) => void; onSupport: () => void;
}) {
  const { t } = useStore();
  const { p, step } = props;
  const name = t(`pf.${p}`);
  const sl = slug(props.wsName);
  const [prop, setProp] = useState(`sc-domain:${sl}.sa`);
  const scopes = (
    <ul className="scope-list">
      {(p === "gsc" ? ["sc.gscRead", "sc.profile"] : ["sc.publish", "sc.insights", "sc.profile"]).map((k) => (
        <li key={k}><Icon name="check" /><span>{t(k)}</span></li>
      ))}
    </ul>
  );

  if (step === "confirming") {
    return (
      <Modal title={t("oa.title", { p: name })} onClose={props.onClose} busy>
        <div className="center-state">
          <div className="spinner lg" />
          <h3 className="h2">{t("oa.confirming", { p: name })}</h3>
          <p className="mt-1">{t("oa.confirmingSub")}</p>
        </div>
      </Modal>
    );
  }
  if (step === "failed") {
    return (
      <Modal
        title={t("oa.title", { p: name })}
        onClose={props.onClose}
        footer={<>
          <Button onClick={props.onSupport}>{t("oa.support")}</Button>
          <Button variant="primary" icon="refresh" onClick={() => props.setStep("intro")}>{t("oa.retry")}</Button>
        </>}
      >
        <div className="center-state">
          <div className="big-icon tone-danger"><Icon name="alert" /></div>
          <h3 className="h2">{t("oa.failTitle", { p: name })}</h3>
          <p className="mt-1">{t("oa.failBody")}</p>
        </div>
      </Modal>
    );
  }
  if (step === "consent") {
    return (
      <Modal
        title={t("oa.title", { p: name })}
        onClose={props.onClose}
        footer={<>
          <Button onClick={() => props.setStep("failed")}>{t("oa.deny")}</Button>
          <Button variant="primary" icon="check" onClick={() => props.onAllow(p === "gsc" ? prop : `@${sl}`)}>{t("oa.allow")}</Button>
        </>}
      >
        <div className="consent">
          <div className="row-between mb-3">
            <PlatformChip p={p} />
            <Badge>{t("oa.consentNote", { p: name })}</Badge>
          </div>
          <h3 className="h2">{t("oa.consentTitle", { p: name })}</h3>
          <p className="caption muted mt-1">{t("oa.as")} <b className="ltr">{props.email}</b></p>
          {p === "gsc" && (
            <div className="field mt-4 m-0">
              <label htmlFor="gsc-prop" className="field-label label">{t("oa.pickProperty")}</label>
              <select className="select body ltr" id="gsc-prop" value={prop} onChange={(e) => setProp(e.target.value)}>
                <option>sc-domain:{sl}.sa</option>
                <option>https://www.{sl}.sa/</option>
              </select>
            </div>
          )}
          {scopes}
        </div>
      </Modal>
    );
  }
  return (
    <Modal
      title={t("oa.title", { p: name })}
      onClose={props.onClose}
      footer={<>
        <Button onClick={props.onClose}>{t("c.cancel")}</Button>
        <Button variant="primary" onClick={() => props.setStep("consent")}>{t("oa.go", { p: name })}</Button>
      </>}
    >
      <PlatformChip p={p} />
      <p className="mt-3">{t("oa.body", { p: name })}</p>
      {scopes}
      <Alert icon="shield" className="mt-4">{t("sc.never")}</Alert>
    </Modal>
  );
}
