"use client";

import { useEffect, useRef, useState } from "react";
import { useStore } from "@/lib/store";

/** Six-box one-time code (MFA, FR-A01). Supports paste. Changing `resetKey` clears it. */
export function OtpInput({ id, onComplete, onChange, invalid, resetKey }: { id: string; onComplete: (code: string) => void; onChange?: () => void; invalid?: boolean; resetKey?: number }) {
  const { t } = useStore();
  const [vals, setVals] = useState<string[]>(Array(6).fill(""));
  const refs = useRef<(HTMLInputElement | null)[]>([]);
  useEffect(() => {
    setVals(Array(6).fill(""));
    refs.current[0]?.focus();
  }, [resetKey]);

  const setAt = (i: number, raw: string) => {
    const digits = raw.replace(/\D/g, "");
    const next = [...vals];
    if (digits.length > 1) {
      digits.split("").slice(0, 6 - i).forEach((d, k) => { next[i + k] = d; });
      refs.current[Math.min(5, i + digits.length - 1)]?.focus();
    } else {
      next[i] = digits;
      if (digits && i < 5) refs.current[i + 1]?.focus();
    }
    setVals(next);
    onChange?.();
    const code = next.join("");
    if (code.length === 6) onComplete(code);
  };

  return (
    <div className={`otp ${invalid ? "invalid" : ""}`} id={id} role="group" aria-label={t("mf.sub")}>
      {vals.map((v, i) => (
        <input
          key={i}
          ref={(el) => { refs.current[i] = el; }}
          className="h1"
          value={v}
          inputMode="numeric"
          maxLength={6}
          aria-label={String(i + 1)}
          autoComplete={i === 0 ? "one-time-code" : "off"}
          onChange={(e) => setAt(i, e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Backspace" && !vals[i] && i > 0) {
              const n = [...vals]; n[i - 1] = ""; setVals(n); refs.current[i - 1]?.focus();
            }
          }}
        />
      ))}
    </div>
  );
}
