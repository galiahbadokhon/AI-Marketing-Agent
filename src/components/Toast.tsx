"use client";

import { createContext, useCallback, useContext, useState, type ReactNode } from "react";
import { Icon } from "./Icon";

type ToastItem = { id: number; msg: string; type?: "error"; leaving?: boolean };
const ToastCtx = createContext<(msg: string, type?: "error") => void>(() => {});

/** Short confirmation messages, bottom corner (above the tab bar on phones). */
export function ToastProvider({ children }: { children: ReactNode }) {
  const [list, setList] = useState<ToastItem[]>([]);
  const toast = useCallback((msg: string, type?: "error") => {
    const id = Date.now() + Math.random();
    setList((l) => [...l, { id, msg, type }]);
    setTimeout(() => setList((l) => l.map((x) => (x.id === id ? { ...x, leaving: true } : x))), 3800);
    setTimeout(() => setList((l) => l.filter((x) => x.id !== id)), 4100);
  }, []);
  return (
    <ToastCtx.Provider value={toast}>
      {children}
      <div className="toast-stack" role="status" aria-live="polite">
        {list.map((x) => (
          <div key={x.id} className={`toast body ${x.type ?? ""} ${x.leaving ? "leaving" : ""}`}>
            <span className="t-ic"><Icon name={x.type === "error" ? "alert" : "check"} /></span>
            <span>{x.msg}</span>
          </div>
        ))}
      </div>
    </ToastCtx.Provider>
  );
}

export const useToast = () => useContext(ToastCtx);
