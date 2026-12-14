"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { LOGO_MAX_BYTES, PLAN_PRICE } from "@/lib/constants";
import { isHex, withVat } from "@/lib/format";
import { getWs } from "@/lib/selectors";
import { useStore } from "@/lib/store";
import { cssVar } from "@/lib/tokens";
import type { Lang } from "@/lib/types";
import { WorkspaceLogo } from "./Avatar";
import { Button } from "./Button";
import { Icon } from "./Icon";
import { Modal } from "./Modal";
import { SegmentedControl } from "./SegmentedControl";
import { FieldError, TextField } from "./TextField";
import { useToast } from "./Toast";

/** Screen 6 form — client name, logo, default language and two brand colours (FR-A03, UC-01 step 7). */
export function WorkspaceModal({ id, onClose }: { id: string | null; onClose: () => void }) {
  const { s, t, lang, actions } = useStore();
  const toast = useToast();
  const w = id ? getWs(s, id) : undefined;
  const [name, setName] = useState(w?.name ?? "");
  const [logo, setLogo] = useState<string | null>(w?.logo ?? null);
  const [wsLang, setWsLang] = useState<Lang>(w?.lang ?? lang);
  // New clients start with Tempo's brand colours, read from tokens.css
  const [c1, setC1] = useState(w?.c1 ?? cssVar("--purple-500"));
  const [c2, setC2] = useState(w?.c2 ?? cssVar("--mint-500"));
  const [err, setErr] = useState<Record<string, string>>({});
  const clear = (k: string) => setErr((x) => ({ ...x, [k]: "" }));

  const onFile = (file?: File) => {
    if (!file) return;
    const okType = /image\/(png|jpeg|svg\+xml)/.test(file.type) || /\.(png|jpe?g|svg)$/i.test(file.name);
    if (!okType || file.size > LOGO_MAX_BYTES) { setErr((e) => ({ ...e, logo: "nc.fileErr" })); return; }
    clear("logo");
    const r = new FileReader();
    r.onload = () => setLogo(String(r.result));
    r.readAsDataURL(file);
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const er: Record<string, string> = {};
    const n = name.trim();
    if (!n) er.name = "err.required";
    else if (n.length > 40) er.name = "nc.long";
    if (!isHex(c1)) er.c1 = "nc.badColor";
    if (!isHex(c2)) er.c2 = "nc.badColor";
    if (Object.keys(er).length) { setErr(er); return; }
    if (actions.saveWorkspace(id, { name: n, lang: wsLang, c1, c2, logo }) === "dupe") { setErr({ name: "nc.dupe" }); return; }
    onClose();
    toast(id ? t("nc.saved") : t("nc.created", { name: n }));
  };

  const colour = (key: "c1" | "c2", label: string, val: string, set: (v: string) => void) => (
    <div className="field">
      <label htmlFor={`ws-${key}-t`} className="field-label label">{label}</label>
      <div className={`color-field ${err[key] ? "invalid" : ""}`}>
        <input type="color" value={isHex(val) ? val : cssVar("--navy-900")} aria-label={label} onChange={(e) => { set(e.target.value.toUpperCase()); clear(key); }} />
        <input type="text" className="body" id={`ws-${key}-t`} value={val} maxLength={7} onChange={(e) => { let v = e.target.value.trim(); if (v && v[0] !== "#") v = `#${v}`; set(v.toUpperCase()); clear(key); }} />
      </div>
      <FieldError error={err[key]} />
    </div>
  );

  return (
    <Modal
      title={w ? t("nc.editTitle") : t("nc.title")}
      sub={t("nc.sub")}
      onClose={onClose}
      footer={<>
        <Button onClick={onClose}>{t("c.cancel")}</Button>
        <Button variant="primary" type="submit" form="ws-form" icon={w ? undefined : "plus"}>{w ? t("nc.save") : t("nc.create")}</Button>
      </>}
    >
      <form id="ws-form" onSubmit={submit} noValidate>
        <TextField id="ws-name" label={t("nc.name")} value={name} onChange={(v) => { setName(v); clear("name"); }} placeholder={t("nc.namePh")} maxLength={60} error={err.name} />
        <div className="field">
          <span className="field-label label">{t("nc.logo")} <span className="muted caption">({t("c.optional")})</span></span>
          <div className="logo-drop">
            <div className="logo-preview">{logo ? <img src={logo} alt="" /> : <Icon name="upload" />}</div>
            <div>
              <div className="row">
                <label className="btn btn-secondary label" htmlFor="ws-logo"><Icon name="upload" />{t("nc.upload")}</label>
                {logo && <button type="button" className="link-btn label" onClick={() => setLogo(null)}>{t("nc.remove")}</button>}
              </div>
              <input type="file" id="ws-logo" className="sr-only" accept=".png,.jpg,.jpeg,.svg,image/png,image/jpeg,image/svg+xml" onChange={(e) => { onFile(e.target.files?.[0]); e.target.value = ""; }} />
              <p className="caption muted mt-2">{t("nc.logoHint")}</p>
            </div>
          </div>
          <FieldError error={err.logo} />
        </div>
        <div className="field">
          <span className="field-label label">{t("nc.lang")}</span>
          <SegmentedControl block label={t("nc.lang")} value={wsLang} onChange={setWsLang} options={[{ value: "ar", label: t("lang.ar") }, { value: "en", label: t("lang.en") }]} />
        </div>
        <div className="split even">
          {colour("c1", t("nc.primary"), c1, setC1)}
          {colour("c2", t("nc.secondary"), c2, setC2)}
        </div>
        <p className="caption muted mb-4">{t("nc.colorsHint")}</p>
        <span className="field-label label">{t("nc.preview")}</span>
        <div className="ws-preview mt-2">
          <WorkspaceLogo ws={{ name: name || t("nc.namePh"), c1: isHex(c1) ? c1 : cssVar("--purple-500"), logo }} size="lg" />
          <div className="grow"><span className="label">{name || t("nc.namePh")}</span><br /><span className="caption muted">{t(wsLang === "ar" ? "c.arabic" : "c.english")}</span></div>
          <span className="brand-bar" style={{ background: `linear-gradient(90deg, ${isHex(c1) ? c1 : "var(--line)"}, ${isHex(c2) ? c2 : "var(--line)"})` }} />
        </div>
      </form>
    </Modal>
  );
}

/** UC-01 alt 7a — the plan's workspace limit is reached: offer an upgrade. */
export function UpgradeModal({ kind, onClose }: { kind: "ws" | "team"; onClose: () => void }) {
  const { t, fmt } = useStore();
  const router = useRouter();
  return (
    <Modal
      title={t("up.title")}
      onClose={onClose}
      footer={<>
        <Button onClick={onClose}>{t("up.later")}</Button>
        <Button variant="primary" icon="zap" onClick={() => { onClose(); router.push("/settings/billing"); }}>{t("up.cta")}</Button>
      </>}
    >
      <div className="row-top">
        <div className="big-icon sm tone-info"><Icon name={kind === "team" ? "users" : "briefcase"} /></div>
        <div>
          <p>{t(kind === "team" ? "up.team" : "up.ws")}</p>
          <ul className="feat mt-4 m-0">
            {[2, 3, 4, 5].map((k) => <li key={k}><Icon name="check" /><span>{t(`f.agency.${k}`)}</span></li>)}
          </ul>
          <p className="mt-4"><b>{fmt.money(PLAN_PRICE.agency)}</b> <span className="muted">{t("bi.perMonth")} · {t("bi.incVat", { a: fmt.money(withVat(PLAN_PRICE.agency)) })}</span></p>
        </div>
      </div>
    </Modal>
  );
}
