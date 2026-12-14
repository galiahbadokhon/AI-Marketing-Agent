"use client";

/**
 * Screen 1 — Sign Up (FR-A01, UC-01 step 1)
 * Name, email, password, user type and interface language.
 */
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Steps } from "@/components/AuthLayout";
import { Button } from "@/components/Button";
import { Icon } from "@/components/Icon";
import { PasswordField } from "@/components/PasswordField";
import { SegmentedControl } from "@/components/SegmentedControl";
import { FieldError, TextField } from "@/components/TextField";
import { useTitle } from "@/components/useTitle";
import { isEmail, pwValid } from "@/lib/format";
import type { IconName } from "@/lib/icons";
import { useStore } from "@/lib/store";
import type { UserType } from "@/lib/types";

const TYPES: [UserType, IconName][] = [["solo", "building"], ["agency", "briefcase"], ["creator", "pen"]];

export default function SignupPage() {
  const { s, t, lang, actions } = useStore();
  const router = useRouter();
  useTitle(t("su.title"));
  const [f, setF] = useState({ name: "", email: "", password: "", type: "" as UserType | "", terms: false });
  const [err, setErr] = useState<Record<string, string>>({});
  const set = <K extends keyof typeof f>(k: K, v: (typeof f)[K]) => { setF((x) => ({ ...x, [k]: v })); setErr((e) => ({ ...e, [k]: "" })); };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const er: Record<string, string> = {};
    const name = f.name.trim(), email = f.email.trim();
    if (name.length < 3) er.name = name ? "err.name" : "err.required";
    if (!email) er.email = "err.required";
    else if (!isEmail(email)) er.email = "err.email";
    else if (s.user.email.toLowerCase() === email.toLowerCase()) er.email = "err.emailTaken";
    if (!pwValid(f.password)) er.password = f.password ? "err.pw" : "err.required";
    if (!f.type) er.type = "err.usertype";
    if (!f.terms) er.terms = "err.terms";
    setErr(er);
    if (Object.keys(er).length) {
      requestAnimationFrame(() => document.querySelector<HTMLElement>("[aria-invalid=true]")?.focus());
      return;
    }
    actions.register({ name, email, password: f.password, type: f.type as UserType });
    router.push("/verify-email");
  };

  return (
    <>
      <Steps active={0} />
      <h1 className="h1">{t("su.title")}</h1>
      <p className="sub">{t("su.sub")}</p>
      <form onSubmit={submit} noValidate>
        <TextField id="su-name" label={t("su.name")} value={f.name} onChange={(v) => set("name", v)} error={err.name} autoComplete="name" placeholder={t("su.namePh")} />
        <TextField id="su-email" type="email" label={t("su.email")} value={f.email} onChange={(v) => set("email", v)} error={err.email} autoComplete="email" placeholder="name@company.sa" />
        <PasswordField id="su-password" label={t("su.password")} value={f.password} onChange={(v) => set("password", v)} error={err.password} withRules autoComplete="new-password" />
        <div className="field">
          <span className="field-label label" id="su-type-label">{t("su.usertype")}</span>
          <div className={`choice-grid ${err.type ? "invalid" : ""}`} role="radiogroup" aria-labelledby="su-type-label">
            {TYPES.map(([k, icon]) => (
              <button type="button" key={k} role="radio" aria-checked={f.type === k} className="choice" onClick={() => set("type", k)}>
                <span className="choice-ic"><Icon name={icon} /></span>
                <span className="label">{t(`ut.${k}`)}</span>
                <span className="caption muted">{t(`ut.${k}.d`)}</span>
              </button>
            ))}
          </div>
          <FieldError error={err.type} />
        </div>
        <div className="field">
          <span className="field-label label">{t("su.uilang")}</span>
          <SegmentedControl block label={t("su.uilang")} value={lang} onChange={actions.setLang} options={[{ value: "ar", label: t("lang.ar") }, { value: "en", label: t("lang.en") }]} />
        </div>
        <div className="field">
          <label className="check caption">
            <input type="checkbox" id="su-terms" checked={f.terms} onChange={(e) => set("terms", e.target.checked)} aria-invalid={err.terms ? true : undefined} />
            <span>{t("su.terms")}</span>
          </label>
          <FieldError error={err.terms} />
        </div>
        <Button variant="primary" type="submit" block>{t("su.submit")}</Button>
      </form>
      <p className="auth-alt">{t("su.have")} <Link href="/login">{t("su.login")}</Link></p>
    </>
  );
}
