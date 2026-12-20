import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import type { Language } from '../types';
import es from './es.json';
import en from './en.json';
import fr from './fr.json';

const DICTIONARIES = { es, en, fr } as const;
const LANG_STORAGE_KEY = 'rallyman-dirt:lang';

type Dict = typeof es;

function resolveInitialLanguage(): Language {
  try {
    const saved = localStorage.getItem(LANG_STORAGE_KEY);
    if (saved === 'es' || saved === 'en' || saved === 'fr') return saved;
  } catch {
    // ignore storage errors
  }
  const browser = typeof navigator !== 'undefined' ? navigator.language.toLowerCase() : 'es';
  if (browser.startsWith('en')) return 'en';
  if (browser.startsWith('fr')) return 'fr';
  return 'es';
}

function getNestedValue(obj: Record<string, unknown>, path: string): string | undefined {
  const parts = path.split('.');
  let current: unknown = obj;
  for (const p of parts) {
    if (current && typeof current === 'object' && p in (current as Record<string, unknown>)) {
      current = (current as Record<string, unknown>)[p];
    } else {
      return undefined;
    }
  }
  return typeof current === 'string' ? current : undefined;
}

interface I18nContextValue {
  lang: Language;
  setLang: (lang: Language) => void;
  t: (key: string, params?: Record<string, string | number>) => string;
}

const I18nContext = createContext<I18nContextValue | null>(null);

export const I18nProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [lang, setLangState] = useState<Language>(resolveInitialLanguage);

  const setLang = (next: Language) => {
    setLangState(next);
    try {
      localStorage.setItem(LANG_STORAGE_KEY, next);
    } catch {
      // ignore storage errors
    }
  };

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  const value = useMemo<I18nContextValue>(() => {
    const dict: Dict = DICTIONARIES[lang];
    const t = (key: string, params?: Record<string, string | number>): string => {
      let resolvedKey = key;
      if (params && typeof params.count === 'number' && params.count !== 1) {
        const pluralCandidate = getNestedValue(dict as unknown as Record<string, unknown>, `${key}_plural`);
        if (pluralCandidate) resolvedKey = `${key}_plural`;
      }
      let str =
        getNestedValue(dict as unknown as Record<string, unknown>, resolvedKey) ??
        getNestedValue(DICTIONARIES.es as unknown as Record<string, unknown>, resolvedKey) ??
        key;
      if (params) {
        for (const [k, v] of Object.entries(params)) {
          str = str.replace(new RegExp(`\\{\\{${k}\\}\\}`, 'g'), String(v));
        }
      }
      return str;
    };
    return { lang, setLang, t };
  }, [lang]);

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
};

export function useI18n(): I18nContextValue {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error('useI18n must be used inside I18nProvider');
  return ctx;
}
