"use client";

import { I18nProvider } from "@/lib/i18n";
import frMessages from "../messages/fr.json";

export default function IntlProvider({ children }: { children: React.ReactNode }) {
  return <I18nProvider initialMessages={frMessages}>{children}</I18nProvider>;
}
