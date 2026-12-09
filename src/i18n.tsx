import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { copy, features, type Copy, type Lang } from "./content";

interface LangCtx {
  lang: Lang;
  setLang: (l: Lang) => void;
  t: Copy;
}
const Ctx = createContext<LangCtx | null>(null);

const STORAGE_KEY = "ugs-lang";

export function LangProvider({ children }: { children: ReactNode }) {
  const [lang, setLang] = useState<Lang>(() => {
    if (!features.languageToggle) return "en";
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved === "te" ? "te" : "en";
  });
  useEffect(() => {
    document.documentElement.lang = lang;
    if (features.languageToggle) localStorage.setItem(STORAGE_KEY, lang);
  }, [lang]);
  return <Ctx.Provider value={{ lang, setLang, t: copy[lang] }}>{children}</Ctx.Provider>;
}

export function useLang() {
  const c = useContext(Ctx);
  if (!c) throw new Error("useLang outside LangProvider");
  return c;
}
export const useCopy = () => useLang().t;
