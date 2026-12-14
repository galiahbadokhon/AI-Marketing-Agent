"use client";

import type { InputHTMLAttributes, ReactNode } from "react";
import { useStore } from "@/lib/store";

/**
 * TextField — Design System §04 (owner: Reman).
 * Label always above · optional live counter · error below in danger · inputs use dir="auto".
 * `error` and `hint` are locale keys (translated here).
 */
type Props = Omit<InputHTMLAttributes<HTMLInputElement & HTMLTextAreaElement>, "onChange" | "value"> & {
  id: string;
  label: ReactNode;
  value: string;
  onChange: (v: string) => void;
  error?: string;
  hint?: string;
  /** show a live counter "n / max" (e.g. 500 for the Studio brief) */
  counter?: number;
  multiline?: boolean;
  /** element placed inside the input at the end (e.g. show-password button) */
  end?: ReactNode;
  /** extra content under the input (e.g. password rules) */
  below?: ReactNode;
  className?: string;
  rows?: number;
};

export function TextField({ id, label, value, onChange, error, hint, counter, multiline, end, below, className, rows, ...inputProps }: Props) {
  const { t } = useStore();
  const describedBy = [error ? `${id}-err` : "", hint ? `${id}-hint` : ""].filter(Boolean).join(" ") || undefined;
  const common = {
    id,
    value,
    dir: inputProps.dir ?? "auto",
    "aria-invalid": error ? true : undefined,
    "aria-describedby": describedBy,
    maxLength: counter ?? inputProps.maxLength,
    ...inputProps,
  };
  const input = multiline
    ? <textarea {...common} rows={rows ?? 3} className={`textarea body ${error ? "invalid" : ""}`} onChange={(e) => onChange(e.target.value)} />
    : <input {...common} className={`input body ${error ? "invalid" : ""}`} onChange={(e) => onChange(e.target.value)} />;

  return (
    <div className={`field ${className ?? ""}`}>
      <label htmlFor={id} className="field-label label">{label}</label>
      {end ? <div className="input-wrap">{input}{end}</div> : input}
      {below}
      {(hint || counter) && (
        <div className="field-meta caption">
          <span id={`${id}-hint`}>{hint ? t(hint) : ""}</span>
          {counter && <span className="ltr">{value.length} / {counter}</span>}
        </div>
      )}
      {error && <div className="field-error caption" id={`${id}-err`} role="alert">{t(error)}</div>}
    </div>
  );
}

/** Error line for custom controls (choice cards, checkbox groups). */
export function FieldError({ error, id }: { error?: string; id?: string }) {
  const { t } = useStore();
  if (!error) return null;
  return <div className="field-error caption" id={id} role="alert">{t(error)}</div>;
}
