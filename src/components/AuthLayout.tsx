"use client";

import type { ReactNode } from "react";
import { DEMO } from "@/lib/seed";
import { useStore } from "@/lib/store";
import { Icon } from "./Icon";
import { LanguageToggle } from "./LanguageToggle";
import { Logo } from "./Logo";

/** Shared frame for screens 1–3 (Sign up, Log in, Verify email). */
export function AuthLayout({ children }: { children: ReactNode }) {
  const { t } = useStore();
  return (
    <div className="auth">
      <section className="auth-brand body-lg">
        <Logo href="/login" />
        <div>
          <h1 className="display">{t("auth.side.title")}</h1>
          <p className="mt-3">{t("auth.side.lead")}</p>
          <ul className="auth-points body">
            <li><span className="pt-ic"><Icon name="sparkles" /></span>{t("auth.side.p1")}</li>
            <li><span className="pt-ic"><Icon name="calendar" /></span>{t("auth.side.p2")}</li>
            <li><span className="pt-ic"><Icon name="grid" /></span>{t("auth.side.p3")}</li>
          </ul>
        </div>
        <div className="auth-foot caption"><Icon name="shieldCheck" small /><span>{t("auth.side.foot")}</span></div>
      </section>
      <section className="auth-main">
        <div className="auth-top">
          <span className="mobile-only"><Logo href="/login" /></span>
          <span />
          <LanguageToggle />
        </div>
        <div className="auth-form-wrap"><div className="auth-form body">{children}</div></div>
      </section>
    </div>
  );
}

/** Sign-up progress: Create account → Verify email → Connect accounts. */
export function Steps({ active }: { active: 0 | 1 | 2 }) {
  const { t } = useStore();
  const items = ["account", "verify", "connect"];
  return (
    <div className="steps label" aria-hidden="true">
      {items.map((k, i) => (
        <span key={k} className="row">
          {i > 0 && <span className="sep" />}
          <span className={`st ${i < active ? "done" : i === active ? "now" : ""}`}>
            <i className="caption">{i < active ? <Icon name="check" small /> : i + 1}</i>
            {t(`steps.${k}`)}
          </span>
        </span>
      ))}
    </div>
  );
}

/** Demo credentials (from mock/data.json) so the team and the doctor can try the flow. */
export function DemoBox() {
  const { t, s, actions } = useStore();
  const rec = s.user.email === DEMO.email ? s.user.recovery[0] : undefined;
  return (
    <div className="demo-box caption">
      <b>{t("demo.title")}</b><br />
      {t("demo.email")}: <span className="ltr">{DEMO.email}</span> · {t("demo.pw")}: <span className="ltr">{DEMO.password}</span><br />
      {t("demo.code")}: <span className="ltr">{DEMO.code}</span>
      {rec && <> · {t("demo.rec")}: <span className="ltr">{rec}</span></>}<br />
      <button type="button" className="link-btn caption mt-1" onClick={() => actions.resetDemo()}>{t("demo.reset")}</button>
    </div>
  );
}

/** Big round icon at the top of auth / empty states. */
export function BigIcon({ name, tone = "info" }: { name: Parameters<typeof Icon>[0]["name"]; tone?: "info" | "danger" }) {
  return <div className={`big-icon tone-${tone}`}><Icon name={name} /></div>;
}
