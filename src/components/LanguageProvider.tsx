"use client";

import React, { createContext, useContext, useEffect, useState } from "react";

export type Lang = "zh" | "en";

interface LanguageContextValue {
  lang: Lang;
  toggleLang: () => void;
  t: (zh: string, en: string) => string;
}

const LanguageContext = createContext<LanguageContextValue>({
  lang: "zh",
  toggleLang: () => {},
  t: (zh) => zh,
});

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLang] = useState<Lang>("zh");

  useEffect(() => {
    const saved = window.localStorage.getItem("site_lang");
    if (saved === "en" || saved === "zh") {
      setLang(saved);
    }
  }, []);

  const toggleLang = () => {
    setLang((prev) => {
      const next: Lang = prev === "zh" ? "en" : "zh";
      window.localStorage.setItem("site_lang", next);
      return next;
    });
  };

  const t = (zh: string, en: string) => (lang === "en" ? en : zh);

  return (
    <LanguageContext.Provider value={{ lang, toggleLang, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  return useContext(LanguageContext);
}
