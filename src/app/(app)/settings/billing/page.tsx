"use client";

/**
 * Screen 5 — Plans & Billing (UC-01 steps 4–5, alt 4a)
 * Free / Starter SAR 189 / Agency SAR 499 (Table 4). The SAR amount plus 15% VAT
 * is sent to the payment gateway; a declined payment keeps the current plan and
 * shows the gateway message; a successful one activates the plan and issues a VAT invoice.
 */
import { useState } from "react";
import { Alert } from "@/components/Alert";
import { Badge } from "@/components/Badge";
import { Button } from "@/components/Button";
import { Card } from "@/components/Card";
import { Icon } from "@/components/Icon";
import { Logo } from "@/components/Logo";
import { ConfirmModal, Modal } from "@/components/Modal";
import { SettingsHeader } from "@/components/SettingsHeader";
import { TextField } from "@/components/TextField";
import { useToast } from "@/components/Toast";
import { useTitle } from "@/components/useTitle";
import { PLAN_ORDER, PLAN_PRICE } from "@/lib/constants";
import { vatOf, withVat } from "@/lib/format";
import { canManage } from "@/lib/selectors";
import { useStore } from "@/lib/store";
import type { Invoice, Plan } from "@/lib/types";

const FEATURE_COUNT: Record<Plan, number> = { free: 3, starter: 5, agency: 5 };

export default function BillingPage() {
  const { s, t, lang, fmt, actions } = useStore();
  const toast = useToast();
  useTitle(t("nav.billing"));
  const [checkout, setCheckout] = useState<Plan | null>(null);
  const [downgrade, setDowngrade] = useState<Plan | null>(null);
  const [invoice, setInvoice] = useState<Invoice | null>(null);
  const cur = s.plan;
  const curIdx = PLAN_ORDER.indexOf(cur);
  const nextPlan = PLAN_ORDER[curIdx + 1];
  const manage = canManage(s);

  return (
    <>
      <SettingsHeader route="billing" sub={t("bi.sub")} />
      <div className="stack">
        {/* Current plan — the one primary action of this view is the next upgrade */}
        <Card>
          <div className="row-between">
            <div className="row">
              <span className="cp-badge"><Icon name={cur === "agency" ? "briefcase" : cur === "starter" ? "zap" : "star"} /></span>
              <div>
                <span className="caption muted">{t("bi.current")}</span>
                <h2 className="h2">{t(`plan.${cur}`)}</h2>
                <p className="caption muted">{cur === "free" || !s.renewsAt ? t("bi.freeNote") : t("bi.renews", { d: fmt.date(s.renewsAt), a: fmt.money(withVat(PLAN_PRICE[cur])) })}</p>
              </div>
            </div>
            {nextPlan && manage && <Button variant="primary" icon="zap" onClick={() => setCheckout(nextPlan)}>{t("bi.upgrade", { plan: t(`plan.${nextPlan}`) })}</Button>}
          </div>
        </Card>

        <div className="plans">
          {PLAN_ORDER.map((p, i) => {
            const price = PLAN_PRICE[p];
            return (
              <div key={p} className={`card plan ${p === cur ? "current" : ""}`}>
                {p === cur && <span className="ribbon"><Badge tone="navy">{t("bi.current")}</Badge></span>}
                <h2 className="h2">{t(`plan.${p}`)}</h2>
                <p className="body muted">{t(`bi.for.${p}`)}</p>
                <div className="price">
                  {lang === "ar"
                    ? <><span className="kpi">{price}</span><span className="label cur">{t("c.currency")}</span></>
                    : <><span className="label cur">{t("c.currency")}</span><span className="kpi">{price}</span></>}
                  <span className="body per">{t("bi.perMonth")}</span>
                </div>
                <div className="vat-line caption">{price ? t("bi.incVat", { a: fmt.money(withVat(price)) }) : t("bi.freeVat")}</div>
                <ul className="feat body">
                  {Array.from({ length: FEATURE_COUNT[p] }, (_, k) => <li key={k}><Icon name="check" /><span>{t(`f.${p}.${k + 1}`)}</span></li>)}
                </ul>
                {p === cur
                  ? <Button block disabled icon="check">{t("bi.currentBtn")}</Button>
                  : i > curIdx
                    ? <Button block disabled={!manage} onClick={() => setCheckout(p)}>{t("bi.upgrade", { plan: t(`plan.${p}`) })}</Button>
                    : <Button variant="ghost" block disabled={!manage} onClick={() => setDowngrade(p)}>{t("bi.downgrade", { plan: t(`plan.${p}`) })}</Button>}
              </div>
            );
          })}
        </div>

        <div className="split">
          <Card title={t("pm.title")}>
            {s.pm ? (
              <div className="row">
                <span className="card-chip caption">{s.pm.brand}</span>
                <div><span className="label ltr">•••• {s.pm.last4}</span><p className="caption muted">{t("pm.expires", { e: s.pm.exp })}</p></div>
              </div>
            ) : <p className="muted">{t("pm.none")}</p>}
            <p className="caption muted row-top mt-4"><Icon name="lock" small /><span>{t("pm.gateway")}</span></p>
          </Card>
          <Card title={t("iv.title")} sub={t("iv.sub")} flush>
            {s.invoices.length ? (
              <div className="table-wrap">
                <table className="table body">
                  <thead><tr className="caption"><th>{t("iv.no")}</th><th>{t("iv.date")}</th><th>{t("iv.plan")}</th><th>{t("iv.amount")}</th><th>{t("iv.status")}</th><th /></tr></thead>
                  <tbody>
                    {s.invoices.map((v) => (
                      <tr key={v.no}>
                        <td className="nowrap"><span className="label ltr">{v.no}</span></td>
                        <td className="nowrap">{fmt.date(v.date)}</td>
                        <td>{t(`plan.${v.plan}`)}</td>
                        <td className="nowrap">{fmt.money(withVat(v.sub))}</td>
                        <td><Badge tone="success" dot>{t("iv.paid")}</Badge></td>
                        <td className="actions"><Button variant="ghost" icon="file" onClick={() => setInvoice(v)}>{t("iv.view")}</Button></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : <div className="empty-small"><Icon name="file" /><p className="mt-2">{t("iv.empty")}</p></div>}
          </Card>
        </div>
      </div>

      {checkout && <CheckoutModal plan={checkout} onClose={() => setCheckout(null)} onPaid={() => { setCheckout(null); toast(t("co.success", { plan: t(`plan.${checkout}`) })); }} />}

      {downgrade && (
        <ConfirmModal
          title={t("dg.title", { plan: t(`plan.${downgrade}`) })}
          confirmLabel={t("dg.confirm")}
          onClose={() => setDowngrade(null)}
          onConfirm={() => { actions.changePlan(downgrade); toast(t("dg.done", { plan: t(`plan.${downgrade}`) })); setDowngrade(null); }}
        >
          <p>{t("dg.body", { plan: t(`plan.${downgrade}`) })}</p>
        </ConfirmModal>
      )}

      {invoice && (
        <Modal
          title={t("iv.doc")}
          wide
          onClose={() => setInvoice(null)}
          footer={<>
            <Button onClick={() => setInvoice(null)}>{t("c.close")}</Button>
            <Button variant="primary" icon="download" onClick={() => window.print()}>{t("iv.print")}</Button>
          </>}
        >
          <div className="invoice-doc">
            <div className="inv-top">
              <div><Logo href="/settings/billing" /><p className="caption muted mt-2">{t("iv.doc")} · <span className="ltr">{invoice.no}</span></p></div>
              <Badge tone="success" dot>{t("iv.paid")}</Badge>
            </div>
            <dl>
              <dt>{t("iv.date")}</dt><dd>{fmt.date(invoice.date, { hour: "2-digit", minute: "2-digit" })}</dd>
              <dt>{t("iv.seller")}</dt><dd>{t("brand.name")}</dd>
              <dt>{t("iv.buyer")}</dt><dd>{s.user.name} · <span className="ltr">{s.user.email}</span></dd>
              <dt>{t("iv.period")}</dt><dd>{t("iv.planLine", { plan: t(`plan.${invoice.plan}`) })}</dd>
            </dl>
            <div className="summary">
              <div className="line"><span>{t("co.subtotal", { plan: t(`plan.${invoice.plan}`) })}</span><b>{fmt.money(invoice.sub)}</b></div>
              <div className="line"><span>{t("co.vat")}</span><b>{fmt.money(vatOf(invoice.sub))}</b></div>
              <div className="line total"><span>{t("iv.amount")}</span><span>{fmt.money(withVat(invoice.sub))}</span></div>
            </div>
          </div>
        </Modal>
      )}
    </>
  );
}

function CheckoutModal({ plan, onClose, onPaid }: { plan: Plan; onClose: () => void; onPaid: () => void }) {
  const { s, t, fmt, actions } = useStore();
  const sub = PLAN_PRICE[plan];
  const [method, setMethod] = useState<"mada" | "card">("mada");
  const [num, setNum] = useState("");
  const [exp, setExp] = useState("");
  const [cvc, setCvc] = useState("");
  const [holder, setHolder] = useState(s.user.name);
  const [err, setErr] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [declined, setDeclined] = useState(false);
  const clear = (k: string) => setErr((x) => ({ ...x, [k]: "" }));

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const digits = num.replace(/\s/g, "");
    const er: Record<string, string> = {};
    if (!/^\d{16}$/.test(digits)) er.num = "co.badCard";
    const m = exp.match(/^(\d{2})\/(\d{2})$/);
    if (!m || +m[1] < 1 || +m[1] > 12 || new Date(2000 + +m[2], +m[1], 1) <= new Date()) er.exp = "co.badExp";
    if (!/^\d{3}$/.test(cvc)) er.cvc = "co.badCvc";
    if (!holder.trim()) er.holder = "err.required";
    setErr(er);
    if (Object.keys(er).length) return;
    setBusy(true);
    setDeclined(false);
    setTimeout(() => {   // simulated round-trip to the payment gateway
      setBusy(false);
      if (actions.subscribe(plan, { num: digits, exp, method }) === "declined") setDeclined(true);   // alt 4a
      else onPaid();
    }, 1500);
  };

  return (
    <Modal
      title={t("co.title", { plan: t(`plan.${plan}`) })}
      sub={t("co.sub")}
      wide
      busy={busy}
      onClose={onClose}
      footer={<>
        <Button onClick={onClose} disabled={busy}>{t("c.cancel")}</Button>
        <Button variant="primary" type="submit" form="checkout-form" id="pay-btn" disabled={busy} loading={busy} icon="lock">
          {busy ? t("co.processing") : t("co.pay", { a: fmt.money(withVat(sub)) })}
        </Button>
      </>}
    >
      <form id="checkout-form" onSubmit={submit} noValidate>
        <div className="split even">
          <div>
            <div className="summary">
              <div className="line"><span>{t("co.subtotal", { plan: t(`plan.${plan}`) })}</span><b>{fmt.money(sub)}</b></div>
              <div className="line"><span>{t("co.vat")}</span><b>{fmt.money(vatOf(sub))}</b></div>
              <div className="line total"><span>{t("co.total")}</span><span>{fmt.money(withVat(sub))}</span></div>
            </div>
            <p className="caption muted row-top mt-4"><Icon name="lock" small /><span>{t("pm.gateway")}</span></p>
          </div>
          <div>
            <span className="field-label label">{t("co.method")}</span>
            <div className="pm-options mt-2" role="radiogroup">
              {(["mada", "card"] as const).map((m) => (
                <label key={m} className={`pm-option label ${method === m ? "active" : ""}`}>
                  <input type="radio" name="method" value={m} checked={method === m} onChange={() => setMethod(m)} />
                  {t(m === "mada" ? "co.mada" : "co.card")}
                </label>
              ))}
            </div>
            <TextField id="num" label={t("co.cardNo")} value={num} dir="ltr" error={err.num} inputMode="numeric" autoComplete="cc-number" placeholder="0000 0000 0000 0000" maxLength={19}
              onChange={(v) => { setNum(v.replace(/\D/g, "").slice(0, 16).replace(/(.{4})/g, "$1 ").trim()); clear("num"); }} />
            <div className="split even">
              <TextField id="exp" label={t("co.exp")} value={exp} dir="ltr" error={err.exp} inputMode="numeric" autoComplete="cc-exp" placeholder="MM/YY" maxLength={5}
                onChange={(v) => { let d = v.replace(/\D/g, "").slice(0, 4); if (d.length >= 3) d = `${d.slice(0, 2)}/${d.slice(2)}`; setExp(d); clear("exp"); }} />
              <TextField id="cvc" label={t("co.cvc")} value={cvc} dir="ltr" error={err.cvc} inputMode="numeric" autoComplete="cc-csc" placeholder="123" maxLength={3}
                onChange={(v) => { setCvc(v.replace(/\D/g, "").slice(0, 3)); clear("cvc"); }} />
            </div>
            <TextField id="holder" label={t("co.holder")} value={holder} error={err.holder} autoComplete="cc-name" onChange={(v) => { setHolder(v); clear("holder"); }} />
            {declined && (
              <Alert tone="danger" icon="alert" title={t("co.declinedTitle")} className="mb-3">
                {t("co.declinedBody", { plan: t(`plan.${s.plan}`) })}
              </Alert>
            )}
            <p className="caption muted">{t("co.test")}</p>
          </div>
        </div>
      </form>
    </Modal>
  );
}
