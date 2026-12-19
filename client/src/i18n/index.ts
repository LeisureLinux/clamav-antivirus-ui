import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import en from "./locales/en.json";
import zhCN from "./locales/zh-CN.json";

export type Language = "en" | "zh-CN";
export type LanguageSetting = Language | "system";

export const LANGUAGES: readonly Language[] = ["en", "zh-CN"];

const STORAGE_KEY = "clamav-gui-language";

/** First supported language from the browser settings; English as fallback. */
export function systemLanguage(
  preferred: readonly string[] = navigator.languages?.length
    ? navigator.languages
    : [navigator.language],
): Language {
  for (const tag of preferred) {
    const normalized = tag.toLowerCase().replace(/_/g, "-");
    if (normalized.startsWith("zh")) return "zh-CN";
    if (normalized.startsWith("en")) return "en";
  }
  return "en";
}

export function readLanguageSetting(): LanguageSetting {
  try {
    const value = localStorage.getItem(STORAGE_KEY);
    if (value === "system" || LANGUAGES.includes(value as Language)) {
      return value as LanguageSetting;
    }
  } catch {
    /* ignore */
  }
  return "system";
}

export function resolveLanguage(setting: LanguageSetting): Language {
  return setting === "system" ? systemLanguage() : setting;
}

export function setLanguageSetting(setting: LanguageSetting): void {
  try {
    localStorage.setItem(STORAGE_KEY, setting);
  } catch {
    /* ignore */
  }
  void i18n.changeLanguage(resolveLanguage(setting));
  document.documentElement.lang = resolveLanguage(setting);
}

void i18n.use(initReactI18next).init({
  resources: {
    en: { translation: en },
    "zh-CN": { translation: zhCN },
  },
  lng: resolveLanguage(readLanguageSetting()),
  fallbackLng: "en",
  interpolation: { escapeValue: false },
  returnNull: false,
});

function syncDocumentLanguage(): void {
  document.documentElement.lang = i18n.language;
  document.title = i18n.t("app.name");
}

syncDocumentLanguage();
i18n.on("languageChanged", syncDocumentLanguage);

export default i18n;
