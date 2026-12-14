"use client";

/**
 * Screen 3 — Verify Email (UC-01 step 2)
 * "Activation link sent" page. The link is valid for 24 hours; opening it
 * verifies the email and creates the personal workspace.
 */
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Alert } from "@/components/Alert";
import { BigIcon, Steps } from "@/components/AuthLayout";
import { Button } from "@/components/Button";
import { useToast } from "@/components/Toast";
import { useTitle } from "@/components/useTitle";
import { RESEND_COOLDOWN_S } from "@/lib/constants";
import { useStore } from "@/lib/store";

export default function VerifyEmailPage() {
  const { s, t, actions } = useStore();
  const router = useRouter();
  const toast = useToast();
  const opening = useRef(false);
  const [now, setNow] = useState(() => Date.now());
  useTitle(t("ve.title"));

  const p = s.pendingSignup;
  useEffect(() => {
    if (opening.current) return;
    if (!p) router.replace(s.session ? "/dashboard" : "/signup");
  }, [p, s.session, router]);
  useEffect(() => { const id = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(id); }, []);
  if (!p) return null;

  const left = Math.ceil((p.sentAt + RESEND_COOLDOWN_S * 1000 - now) / 1000);

  const open = () => {
    opening.current = true;
    actions.verifyEmail();
    toast(t("ve.done"));
    router.replace("/settings/accounts");   // next step: connect accounts (NFR-08)
  };

  return (
    <>
      <Steps active={1} />
      <BigIcon name="mail" />
      <h1 className="h1">{t("ve.title")}</h1>
      <p className="sub">
        {t("ve.sent")}<br />
        <span className="email-pill ltr">{p.email}</span>
      </p>
      <Alert icon="clock" className="mb-6">{t("ve.valid")}</Alert>
      <Button variant="primary" icon="check" block onClick={open}>{t("ve.demo")}</Button>
      <p className="auth-alt">
        {t("ve.noemail")}{" "}
        <button type="button" className="link-btn" disabled={left > 0} onClick={() => { actions.resendVerification(); setNow(Date.now()); toast(t("ve.resent")); }}>
          {left > 0 ? t("ve.resendIn", { s: left }) : t("ve.resend")}
        </button>
      </p>
      <p className="auth-alt mt-2"><Link href="/signup">{t("ve.change")}</Link></p>
    </>
  );
}
