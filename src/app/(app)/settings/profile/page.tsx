"use client";

/**
 * Screen 8 — Settings / Profile (NFR-06, NFR-07, NFR-09, UC-01 step 3)
 * Change the interface language, Hijri/Gregorian calendar, enable MFA
 * (authenticator app + recovery codes) and the PDPL data request / deletion.
 */
import { useMemo, useState } from "react";
import { Alert } from "@/components/Alert";
import { Avatar } from "@/components/Avatar";
import { Badge } from "@/components/Badge";
import { Button } from "@/components/Button";
import { Card } from "@/components/Card";
import { Icon } from "@/components/Icon";
import { ConfirmModal, Modal } from "@/components/Modal";
import { OtpInput } from "@/components/OtpInput";
import { SegmentedControl } from "@/components/SegmentedControl";
import { SettingsHeader } from "@/components/SettingsHeader";
import { FieldError, TextField } from "@/components/TextField";
import { useToast } from "@/components/Toast";
import { useTitle } from "@/components/useTitle";
import { genRecoveryCodes } from "@/lib/format";
import { useStore } from "@/lib/store";
import type { UserType } from "@/lib/types";

export default function ProfilePage() {
  const { s, t, lang, fmt, actions } = useStore();
  const toast = useToast();
  useTitle(t("nav.profile"));
  const u = s.user;
  const [name, setName] = useState(u.name);
  const [type, setType] = useState<UserType>(u.type);
  const [nameErr, setNameErr] = useState("");
  const [modal, setModal] = useState<null | "mfa-on" | "mfa-off" | "codes" | "delete">(null);

  const saveProfile = () => {
    const n = name.trim();
    if (n.length < 3) { setNameErr(n ? "err.name" : "err.required"); return; }
    actions.updateProfile(n, type);
    toast(t("pr.saved"));
  };

  const row = (title: string, sub: string | null, control: React.ReactNode) => (
    <div className="setting-row">
      <div><span className="label">{title}</span>{sub && <span className="sr-sub caption">{sub}</span>}</div>
      {control}
    </div>
  );

  return (
    <>
      <SettingsHeader route="profile" sub={t("set.sub")} />
      <div className="settings-grid">
        {/* Personal information — the one primary action of this view */}
        <Card title={t("pr.personal")} sub={t("pr.personalSub")} onSubmit={saveProfile} footer={<Button variant="primary" type="submit">{t("c.save")}</Button>}>
          <div className="profile-head">
            <Avatar name={u.name} email={u.email} large self />
            <div>
              <span className="h2">{u.name}</span><br />
              <span className="caption muted ltr">{u.email}</span> <Badge tone="success" icon="check">{t("pr.verified")}</Badge>
            </div>
          </div>
          <TextField id="pr-name" label={t("su.name")} value={name} onChange={(v) => { setName(v); setNameErr(""); }} error={nameErr} autoComplete="name" />
          <TextField id="pr-email" label={t("su.email")} value={u.email} onChange={() => {}} readOnly dir="ltr" />
          <div className="field m-0">
            <label htmlFor="pr-type" className="field-label label">{t("su.usertype")}</label>
            <select className="select body" id="pr-type" value={type} onChange={(e) => setType(e.target.value as UserType)}>
              {(["solo", "agency", "creator"] as UserType[]).map((k) => <option key={k} value={k}>{t(`ut.label.${k}`)}</option>)}
            </select>
          </div>
        </Card>

        {/* Language & region — NFR-07, NFR-09 */}
        <Card title={t("pr.prefs")} sub={t("pr.prefsSub")}>
          {row(t("pr.lang"), null,
            <SegmentedControl label={t("pr.lang")} value={lang} onChange={actions.setLang} options={[{ value: "ar", label: t("lang.ar") }, { value: "en", label: t("lang.en") }]} />)}
          {row(t("pr.calendar"), t("pr.today", { d: fmt.date(Date.now(), { weekday: "long", month: "long" }) }),
            <SegmentedControl label={t("pr.calendar")} value={u.calendar} onChange={actions.setCalendar} options={[{ value: "gregorian", label: t("pr.greg") }, { value: "hijri", label: t("pr.hijri") }]} />)}
          {row(t("pr.tz"), null, <Badge>{t("pr.tzVal")}</Badge>)}
          {row(t("pr.currency"), null, <Badge>{t("pr.currencyVal")}</Badge>)}
        </Card>

        {/* Security — MFA (UC-01 step 3, alt 3a) */}
        <Card title={t("pr.security")} sub={t("pr.securitySub")}>
          {row(t("pr.mfa"), t("pr.mfaDesc"),
            <div className="row">
              <Badge tone={u.mfa ? "success" : "neutral"} dot>{u.mfa ? t("pr.on") : t("pr.off")}</Badge>
              {u.mfa
                ? <Button onClick={() => setModal("mfa-off")}>{t("pr.disable")}</Button>
                : <Button icon="shield" onClick={() => setModal("mfa-on")}>{t("pr.enable")}</Button>}
            </div>)}
          {u.mfa && row(t("pr.codes"), t("pr.codesDesc", { n: u.recovery.length }),
            <Button icon="key" onClick={() => setModal("codes")}>{t("pr.viewCodes")}</Button>)}
        </Card>

        {/* Privacy — NFR-06 (Saudi PDPL) */}
        <Card title={t("pr.privacy")} sub={t("pr.privacySub")}>
          <div className="region-box tone-success body"><Icon name="pin" /><span>{t("pr.region")}</span></div>
          {row(t("pr.export"), t("pr.exportDesc"), u.exportReq
            ? <Badge tone="success" icon="check">{t("pr.exportPending", { d: fmt.date(u.exportReq) })}</Badge>
            : <Button icon="download" onClick={() => { actions.requestExport(); toast(t("pr.exportDone", { e: u.email })); }}>{t("pr.exportBtn")}</Button>)}
          {row(t("pr.delete"), t("pr.deleteDesc"), u.deleteReq ? null : <Button variant="danger" icon="trash" onClick={() => setModal("delete")}>{t("pr.deleteBtn")}</Button>)}
          {u.deleteReq && <Alert tone="danger" icon="alert" className="mt-3">{t("dl.pending", { d: fmt.date(u.deleteReq) })}</Alert>}
        </Card>

        <Card className="span-2">
          {row(t("pr.demo"), t("pr.demoDesc"), <Button variant="ghost" icon="refresh" onClick={() => { actions.resetDemo(); toast(t("demo.resetDone")); }}>{t("demo.reset")}</Button>)}
        </Card>
      </div>

      {modal === "mfa-on" && <MfaSetupModal onClose={() => setModal(null)} />}
      {modal === "codes" && <CodesModal codes={u.recovery} onClose={() => setModal(null)} />}
      {modal === "mfa-off" && (
        <ConfirmModal title={t("md.title")} confirmLabel={t("pr.disable")} onClose={() => setModal(null)} onConfirm={() => { actions.disableMfa(); setModal(null); toast(t("md.off")); }}>
          <p>{t("md.body")}</p>
        </ConfirmModal>
      )}
      {modal === "delete" && <DeleteModal onClose={() => setModal(null)} />}
    </>
  );
}

/** Pseudo QR pattern for the demo (the real one encodes the otpauth:// URI returned by the API). */
function QrCode({ seed }: { seed: string }) {
  const cells = useMemo(() => {
    const n = 25;
    let h = 2166136261;
    for (const ch of seed) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619) >>> 0; }
    const rnd = () => { h ^= h << 13; h >>>= 0; h ^= h >>> 17; h ^= h << 5; h >>>= 0; return h / 4294967296; };
    const inFinder = (x: number, y: number) => [[0, 0], [n - 7, 0], [0, n - 7]].some(([fx, fy]) => x >= fx - 1 && x <= fx + 7 && y >= fy - 1 && y <= fy + 7);
    const out: [number, number][] = [];
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (!inFinder(x, y) && rnd() > 0.52) out.push([x, y]);
    return out;
  }, [seed]);
  const finder = (fx: number, fy: number) => (
    <g key={`${fx}-${fy}`}>
      <rect x={fx} y={fy} width="7" height="7" />
      <rect x={fx + 1} y={fy + 1} width="5" height="5" className="qr-hole" />
      <rect x={fx + 2} y={fy + 2} width="3" height="3" />
    </g>
  );
  return (
    <svg className="qr" viewBox="0 0 25 25" shapeRendering="crispEdges" role="img" aria-label="QR code">
      <g>
        {cells.map(([x, y]) => <rect key={`${x}-${y}`} x={x} y={y} width="1" height="1" />)}
        {finder(0, 0)}{finder(18, 0)}{finder(0, 18)}
      </g>
    </svg>
  );
}

function MfaSetupModal({ onClose }: { onClose: () => void }) {
  const { t, actions } = useStore();
  const toast = useToast();
  const [secret] = useState(() => genRecoveryCodes(3).join("").replace(/-/g, "").match(/.{1,4}/g)!.join(" "));
  const [bad, setBad] = useState(false);
  const [resetKey, setResetKey] = useState(0);
  const [codes, setCodes] = useState<string[] | null>(null);

  if (codes) return <CodesModal codes={codes} done onClose={() => { onClose(); toast(t("ms.on")); }} />;

  return (
    <Modal title={t("ms.title")} onClose={onClose} footer={<Button onClick={onClose}>{t("c.cancel")}</Button>}>
      <div className="mfa-setup">
        <QrCode seed={secret} />
        <div>
          <p>{t("ms.s1")}</p>
          <p className="caption muted mt-3">{t("ms.key")}</p>
          <span className="secret label">{secret}</span>
          <p className="mt-4 mb-3">{t("ms.s2")}</p>
          <OtpInput
            id="setup-otp"
            invalid={bad}
            resetKey={resetKey}
            onChange={() => setBad(false)}
            onComplete={(code) => {
              const res = actions.enableMfa(secret, code);
              if (res) setCodes(res);
              else { setBad(true); setResetKey((k) => k + 1); }
            }}
          />
          {bad && <div className="mt-2"><FieldError error="mf.bad" /></div>}
          <p className="caption muted mt-2">{t("ms.demo")}</p>
        </div>
      </div>
    </Modal>
  );
}

function CodesModal({ codes, done, onClose }: { codes: string[]; done?: boolean; onClose: () => void }) {
  const { t } = useStore();
  const toast = useToast();
  const copy = async () => {
    try { await navigator.clipboard.writeText(codes.join("\n")); toast(t("c.copied")); }
    catch { toast(t("c.copyFail"), "error"); }
  };
  return (
    <Modal
      title={t("rc.title")}
      onClose={onClose}
      footer={<>
        <Button icon="copy" onClick={copy}>{t("rc.copy")}</Button>
        <Button variant="primary" onClick={onClose}>{done ? t("rc.done") : t("c.close")}</Button>
      </>}
    >
      <p className="mb-4">{t("rc.body")}</p>
      <div className="codes">{codes.map((c) => <code key={c} className="label">{c}</code>)}</div>
    </Modal>
  );
}

function DeleteModal({ onClose }: { onClose: () => void }) {
  const { t, fmt, actions } = useStore();
  const toast = useToast();
  const [v, setV] = useState("");
  return (
    <ConfirmModal
      title={t("dl.title")}
      confirmLabel={t("dl.confirm")}
      disabled={v !== "DELETE"}
      onClose={onClose}
      onConfirm={() => { actions.requestDeletion(); onClose(); toast(t("dl.pending", { d: fmt.date(Date.now()) })); }}
    >
      <Alert tone="danger" icon="alert" className="mb-4">{t("dl.body")}</Alert>
      <TextField id="del-confirm" label={t("dl.type")} value={v} onChange={setV} autoComplete="off" placeholder="DELETE" dir="ltr" className="m-0" />
    </ConfirmModal>
  );
}
