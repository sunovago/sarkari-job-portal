import { DEFAULT_LOCALE, isSupportedLocale, type Locale } from "@sarkari/shared";

function getEnv(key: string, fallback: string): string {
  const value = process.env[key];
  return value && value.trim().length > 0 ? value.trim() : fallback;
}

const rawLocale = getEnv("NEXT_PUBLIC_DEFAULT_LOCALE", DEFAULT_LOCALE);

export const env = {
  appName: getEnv("NEXT_PUBLIC_APP_NAME", "Sarkari Job Portal"),
  appUrl: getEnv("NEXT_PUBLIC_APP_URL", "http://localhost:3000"),
  apiUrl: getEnv("NEXT_PUBLIC_API_URL", "http://localhost:8000"),
  defaultLocale: (isSupportedLocale(rawLocale) ? rawLocale : DEFAULT_LOCALE) as Locale,
} as const;
