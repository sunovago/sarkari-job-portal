export const SUPPORTED_LOCALES = ["hi", "en"] as const;
export type Locale = (typeof SUPPORTED_LOCALES)[number];
export const DEFAULT_LOCALE: Locale = "hi";

export function isSupportedLocale(value: string | undefined | null): value is Locale {
  return value === "hi" || value === "en";
}
