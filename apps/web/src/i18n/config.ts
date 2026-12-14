import { DEFAULT_LOCALE, SUPPORTED_LOCALES, isSupportedLocale, type Locale } from "@sarkari/shared";

export { DEFAULT_LOCALE, SUPPORTED_LOCALES, isSupportedLocale };
export type { Locale };

export const LOCALE_COOKIE_NAME = "NEXT_LOCALE";

export const LOCALE_LABELS: Record<Locale, { native: string; english: string }> = {
  hi: { native: "हिन्दी", english: "Hindi" },
  en: { native: "English", english: "English" },
};
