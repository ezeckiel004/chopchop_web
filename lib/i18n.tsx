import { createContext, useContext, useState, useEffect, useCallback, ReactNode } from "react";

export type Locale = "fr" | "en" | "pt";
type Messages = Record<string, any>;

interface I18nContextValue {
  locale: Locale;
  setLocale: (l: Locale) => void;
  t: (key: string, params?: Record<string, string | number>) => string;
}

const I18nContext = createContext<I18nContextValue | null>(null);

function getNestedValue(obj: Messages, path: string): string | undefined {
  return path.split(".").reduce<any>((acc, part) => acc?.[part], obj);
}

export function I18nProvider({ children, initialMessages }: { children: ReactNode; initialMessages: Messages }) {
  const [locale, setLocaleState] = useState<Locale>("fr");
  const [messages, setMessages] = useState<Messages>(initialMessages);

  useEffect(() => {
    const stored = document.cookie.match(/CHOPCHOP_LOCALE=(\w+)/)?.[1];
    if (stored === "en" || stored === "fr" || stored === "pt") {
      setLocaleState(stored as Locale);
      if (document.documentElement) {
        document.documentElement.lang = stored;
      }
      if (stored !== "fr") {
        import(`@/messages/${stored}.json`).then((mod) => setMessages(mod.default));
      }
    }
  }, []);

  const setLocale = useCallback((l: Locale) => {
    setLocaleState(l);
    document.cookie = `CHOPCHOP_LOCALE=${l}; path=/; max-age=31536000`;
    if (document.documentElement) {
      document.documentElement.lang = l;
    }
    import(`@/messages/${l}.json`).then((mod) => setMessages(mod.default));
  }, []);

  const t = useCallback(
    (key: string, params?: Record<string, string | number>): string => {
      let value = getNestedValue(messages, key);
      if (value === undefined) {
        return key;
      }
      if (params) {
        Object.entries(params).forEach(([k, v]) => {
          value = value!.replace(new RegExp(`\\{${k}\\}`, "g"), String(v));
        });
      }
      return value;
    },
    [messages]
  );

  return <I18nContext.Provider value={{ locale, setLocale, t }}>{children}</I18nContext.Provider>;
}

export function useLocale(): Locale {
  const ctx = useContext(I18nContext);
  if (!ctx) return "fr";
  return ctx.locale;
}

export function useTranslations(namespace?: string) {
  const ctx = useContext(I18nContext);
  if (!ctx) {
    return (key: string, params?: Record<string, string | number>) => {
      const fullKey = namespace ? `${namespace}.${key}` : key;
      return fullKey;
    };
  }
  if (namespace) {
    return (key: string, params?: Record<string, string | number>) => ctx.t(`${namespace}.${key}`, params);
  }
  return ctx.t;
}
