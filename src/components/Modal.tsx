"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { useStore } from "@/lib/store";
import { Button } from "./Button";
import { Icon } from "./Icon";

/** Dialog with shadow-pop and radius-lg. Esc / backdrop close it unless `busy`. */
export function Modal(props: { title: ReactNode; sub?: ReactNode; wide?: boolean; busy?: boolean; onClose: () => void; footer?: ReactNode; children: ReactNode }) {
  const { t } = useStore();
  const box = useRef<HTMLDivElement>(null);
  const { busy, onClose } = props;
  useEffect(() => {
    const h = (e: KeyboardEvent) => { if (e.key === "Escape" && !busy) onClose(); };
    document.addEventListener("keydown", h);
    return () => document.removeEventListener("keydown", h);
  }, [busy, onClose]);
  useEffect(() => {
    box.current?.querySelector<HTMLElement>(".modal-body input:not([type=hidden]):not([type=file]):not([readonly]), .modal-body select")?.focus();
  }, []);
  return createPortal(
    <div className="modal-backdrop" onMouseDown={(e) => { if (e.target === e.currentTarget && !busy) onClose(); }}>
      <div className={`modal ${props.wide ? "wide" : ""}`} role="dialog" aria-modal="true" aria-labelledby="modal-title" ref={box}>
        <div className="modal-head">
          <div>
            <h2 id="modal-title" className="h2">{props.title}</h2>
            {props.sub && <p className="body">{props.sub}</p>}
          </div>
          <button type="button" className="modal-close" onClick={() => { if (!busy) onClose(); }} aria-label={t("c.close")}><Icon name="x" /></button>
        </div>
        <div className="modal-body body">{props.children}</div>
        {props.footer && <div className="modal-foot">{props.footer}</div>}
      </div>
    </div>,
    document.body,
  );
}

/** Confirm step for destructive actions ("danger = always confirm"). */
export function ConfirmModal(props: { title: string; children: ReactNode; confirmLabel: string; onConfirm: () => void; onClose: () => void; safe?: boolean; disabled?: boolean }) {
  const { t } = useStore();
  return (
    <Modal
      title={props.title}
      onClose={props.onClose}
      footer={<>
        <Button onClick={props.onClose}>{t("c.cancel")}</Button>
        <Button variant={props.safe ? "primary" : "danger"} onClick={props.onConfirm} disabled={props.disabled}>{props.confirmLabel}</Button>
      </>}
    >
      {props.children}
    </Modal>
  );
}
