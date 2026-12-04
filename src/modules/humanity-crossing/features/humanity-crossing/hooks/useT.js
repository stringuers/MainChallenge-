import { useCallback } from "react";
import { DICTIONARY } from "../data/i18n";
import { useStore } from "../state/store";

/** Translate a UI key with the current language: t("hud.pause"), t("x", { n: 3 }). */
export function useT() {
  const lang = useStore((s) => s.lang);
  return useCallback(
    (key, vars) => {
      let text = DICTIONARY[lang][key] ?? DICTIONARY.fr[key];
      if (text === undefined) {
        if (import.meta.env.DEV) console.warn("[i18n] missing key", key);
        return key;
      }
      if (vars) for (const [name, value] of Object.entries(vars)) text = text.replaceAll(`{${name}}`, value);
      return text;
    },
    [lang],
  );
}

/** Pick the current language from bilingual content: pick({ fr, en }). */
export function usePick() {
  const lang = useStore((s) => s.lang);
  return useCallback((content) => content?.[lang] ?? content?.fr ?? "", [lang]);
}
