"use client";

import type { IconType } from "react-icons";
import { FaGoogle, FaInstagram, FaSnapchat, FaXTwitter } from "react-icons/fa6";
import { useStore } from "@/lib/store";
import type { Platform } from "@/lib/types";

/**
 * PlatformChip — Design System §04 (owner: Mays). Names a platform.
 * Official platform icons: Font Awesome Free brands (CC BY 4.0) via react-icons (MIT).
 * Platform colours are used here only — never on buttons or backgrounds.
 */
const LOGO: Record<Platform, IconType> = { instagram: FaInstagram, snapchat: FaSnapchat, x: FaXTwitter, gsc: FaGoogle };

export function PlatformChip({ p, showName = true, large, small }: { p: Platform; showName?: boolean; large?: boolean; small?: boolean }) {
  const { t } = useStore();
  const Logo = LOGO[p];
  return (
    <span className="pf-chip" title={showName ? undefined : t(`pf.${p}`)}>
      <span className={`pf-mark ${p} ${large ? "lg" : ""} ${small ? "sm" : ""}`} aria-hidden="true">
        <Logo />
      </span>
      {showName ? <span className="label">{t(`pf.${p}`)}</span> : <span className="sr-only">{t(`pf.${p}`)}</span>}
    </span>
  );
}

/** Toggle buttons to choose platforms (Content Studio, Schedule post). */
export function PlatformPicker<T extends Platform>({ value, onChange, options, label }: { value: T[]; onChange: (v: T[]) => void; options: T[]; label: string }) {
  return (
    <div className="pf-picker" role="group" aria-label={label}>
      {options.map((p) => {
        const on = value.includes(p);
        return (
          <button key={p} type="button" aria-pressed={on} className="pf-pick" onClick={() => onChange(on ? value.filter((x) => x !== p) : [...value, p])}>
            <PlatformChip p={p} />
          </button>
        );
      })}
    </div>
  );
}
