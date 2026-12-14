"use client";

import { useStore } from "@/lib/store";
import { SegmentedControl } from "./SegmentedControl";

/** EN | ع toggle in the top bar — flips the whole app between LTR and RTL (NFR-07). */
export function LanguageToggle() {
  const { t, lang, actions } = useStore();
  return (
    <SegmentedControl
      label={t("top.langSwitch")}
      value={lang}
      onChange={actions.setLang}
      options={[{ value: "en", label: t("lang.short.en") }, { value: "ar", label: t("lang.short.ar") }]}
    />
  );
}
