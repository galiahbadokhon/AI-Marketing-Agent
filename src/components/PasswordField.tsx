"use client";

import { useState } from "react";
import { pwChecks, pwScore } from "@/lib/format";
import { useStore } from "@/lib/store";
import { Icon } from "./Icon";
import { TextField } from "./TextField";

/** Password input built on TextField: show/hide button + optional strength rules (FR-A01). */
export function PasswordField(props: { id: string; label: string; value: string; onChange: (v: string) => void; error?: string; withRules?: boolean; autoComplete: string }) {
  const { t } = useStore();
  const [show, setShow] = useState(false);
  const c = pwChecks(props.value);
  return (
    <TextField
      id={props.id}
      label={props.label}
      value={props.value}
      onChange={props.onChange}
      error={props.error}
      type={show ? "text" : "password"}
      dir="ltr"
      autoComplete={props.autoComplete}
      end={
        <button type="button" className="input-btn" onClick={() => setShow(!show)} aria-label={t("su.showPw")} aria-pressed={show}>
          <Icon name={show ? "eyeOff" : "eye"} />
        </button>
      }
      below={props.withRules && (
        <>
          <div className="strength" data-s={pwScore(props.value)}><i /><i /><i /><i /></div>
          <div className="pw-rules caption">
            {(["len", "upper", "num", "sym"] as const).map((k) => (
              <span key={k} className={c[k] ? "ok" : ""}><Icon name="check" small />{t(`pw.${k}`)}</span>
            ))}
          </div>
        </>
      )}
    />
  );
}
