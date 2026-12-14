"use client";

/**
 * Screen 2 — Log In (FR-A01)
 * Lock message after 5 failed attempts (UC-01 alt 1a), MFA code box (step 3)
 * and sign-in with a recovery code when the MFA device is lost (alt 3a).
 */
import Link from "next/link";
import { useEffect, useState } from "react";
import { Alert } from "@/components/Alert";
import { BigIcon, DemoBox } from "@/components/AuthLayout";
import { Button } from "@/components/Button";
import { OtpInput } from "@/components/OtpInput";
import { PasswordField } from "@/components/PasswordField";
import { FieldError, TextField } from "@/components/TextField";
import { useToast } from "@/components/Toast";
import { useTitle } from "@/components/useTitle";
import { LOCK_ATTEMPTS, MIN } from "@/lib/constants";
import { isEmail } from "@/lib/format";
import { useStore } from "@/lib/store";

type Step = "creds" | "mfa" | "recovery";

export default function LoginPage() {
  const { s, t, actions } = useStore();
  const toast = useToast();
  useTitle(t("li.submit"));
  const [step, setStep] = useState<Step>("creds");
  const [email, setEmail] = useState("");
  const [pw, setPw] = useState("");
  const [err, setErr] = useState<Record<string, string>>({});
  const [loginError, setLoginError] = useState(false);
  const [otpBad, setOtpBad] = useState(false);
  const [otpReset, setOtpReset] = useState(0);
  const [rec, setRec] = useState("");
  const [now, setNow] = useState(() => Date.now());

  const locked = s.auth.lockUntil > now;
  useEffect(() => {
    if (!locked) return;
    const id = setInterval(() => {
      const n = Date.now();
      setNow(n);
      if (n >= s.auth.lockUntil) { actions.unlock(); setLoginError(false); toast(t("lk.unlocked")); }
    }, 1000);
    return () => clearInterval(id);
  }, [locked, s.auth.lockUntil, actions, toast, t]);

  const submitCreds = (e: React.FormEvent) => {
    e.preventDefault();
    const er: Record<string, string> = {};
    if (!email.trim()) er.email = "err.required";
    else if (!isEmail(email)) er.email = "err.email";
    if (!pw) er.pw = "err.required";
    setErr(er);
    if (Object.keys(er).length) return;
    const r = actions.login(email.trim(), pw);
    setNow(Date.now());
    setPw("");
    if (r === "bad") setLoginError(true);
    else if (r === "mfa") { setLoginError(false); setStep("mfa"); }
    // "ok" → the (auth) layout redirects to /dashboard; "locked" → lock screen below
  };

  const submitMfa = (code: string) => {
    if (!actions.verifyMfa(code)) { setOtpBad(true); setOtpReset((k) => k + 1); }
  };

  const submitRecovery = (e: React.FormEvent) => {
    e.preventDefault();
    const left = actions.redeemRecoveryCode(rec);
    if (left < 0) { setErr({ rec: "mf.badRec" }); return; }
    toast(t("mf.recUsed", { n: left }));
  };

  /* ---------- Locked for 15 minutes (alt 1a) ---------- */
  if (locked) {
    const ms = Math.max(0, s.auth.lockUntil - now);
    const mm = String(Math.floor(ms / MIN)).padStart(2, "0");
    const ss = String(Math.floor((ms % MIN) / 1000)).padStart(2, "0");
    return (
      <>
        <BigIcon name="lock" tone="danger" />
        <h1 className="h1">{t("lk.title")}</h1>
        <p className="sub m-0 mt-1">{t("lk.body")}</p>
        <div className="countdown display" aria-live="polite">{mm}:{ss}</div>
        <DemoBox />
      </>
    );
  }

  /* ---------- MFA code (step 3) ---------- */
  if (step === "mfa") {
    return (
      <>
        <BigIcon name="phone" />
        <h1 className="h1">{t("mf.title")}</h1>
        <p className="sub">{t("mf.sub")}</p>
        <OtpInput id="mfa-otp" onComplete={submitMfa} invalid={otpBad} onChange={() => setOtpBad(false)} resetKey={otpReset} />
        {otpBad && <div className="text-center mt-2"><FieldError error="mf.bad" /></div>}
        <p className="auth-alt"><button type="button" className="link-btn" onClick={() => { setErr({}); setStep("recovery"); }}>{t("mf.useRecovery")}</button></p>
        <p className="auth-alt mt-2"><button type="button" className="link-btn" onClick={() => setStep("creds")}>{t("mf.backLogin")}</button></p>
        <DemoBox />
      </>
    );
  }

  /* ---------- Recovery code (alt 3a) ---------- */
  if (step === "recovery") {
    return (
      <>
        <BigIcon name="key" />
        <h1 className="h1">{t("mf.recTitle")}</h1>
        <p className="sub">{t("mf.recSub")}</p>
        <form onSubmit={submitRecovery} noValidate>
          <TextField id="rec-code" label={t("mf.recLabel")} value={rec} onChange={(v) => { setRec(v.toUpperCase()); setErr({}); }} error={err.rec} autoComplete="one-time-code" placeholder="XXXX-XXXX" maxLength={9} dir="ltr" />
          <Button variant="primary" type="submit" block>{t("mf.verify")}</Button>
        </form>
        <p className="auth-alt"><button type="button" className="link-btn" onClick={() => setStep("mfa")}>{t("mf.useApp")}</button></p>
        <DemoBox />
      </>
    );
  }

  /* ---------- Email + password ---------- */
  return (
    <>
      <h1 className="h1">{t("li.title")}</h1>
      <p className="sub">{t("li.sub")}</p>
      {loginError && (
        <Alert tone="danger" icon="alert" title={t("li.bad")} className="mb-4">
          {t("li.left", { n: LOCK_ATTEMPTS - s.auth.attempts })}
        </Alert>
      )}
      <form onSubmit={submitCreds} noValidate>
        <TextField id="li-email" type="email" label={t("su.email")} value={email} onChange={(v) => { setEmail(v); setErr((x) => ({ ...x, email: "" })); }} error={err.email} autoComplete="username" placeholder="name@company.sa" />
        <PasswordField id="li-password" label={t("su.password")} value={pw} onChange={(v) => { setPw(v); setErr((x) => ({ ...x, pw: "" })); }} error={err.pw} autoComplete="current-password" />
        <Button variant="primary" type="submit" block>{t("li.submit")}</Button>
      </form>
      <p className="auth-alt">{t("li.new")} <Link href="/signup">{t("li.create")}</Link></p>
      <DemoBox />
    </>
  );
}
