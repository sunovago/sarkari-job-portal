"use client";

import * as React from "react";
import { usePathname, useRouter } from "next/navigation";
import { Languages } from "lucide-react";
import {
  LOCALE_COOKIE_NAME,
  LOCALE_LABELS,
  SUPPORTED_LOCALES,
  type Locale,
} from "@/i18n/config";
import { Button } from "@/components/ui/button";

interface LanguageSwitcherProps {
  currentLocale: Locale;
  label: string;
}

export function LanguageSwitcher({ currentLocale, label }: LanguageSwitcherProps) {
  const pathname = usePathname();
  const router = useRouter();

  const nextLocale: Locale = currentLocale === "hi" ? "en" : "hi";

  function handleSwitch(targetLocale: Locale) {
    if (!SUPPORTED_LOCALES.includes(targetLocale) || targetLocale === currentLocale) {
      return;
    }

    document.cookie = `${LOCALE_COOKIE_NAME}=${targetLocale}; path=/; max-age=31536000; SameSite=Lax`;

    const segments = pathname.split("/");
    if (segments[1] && SUPPORTED_LOCALES.includes(segments[1] as Locale)) {
      segments[1] = targetLocale;
    } else {
      segments.splice(1, 0, targetLocale);
    }

    const nextPath = segments.join("/") || `/${targetLocale}`;
    router.push(nextPath);
  }

  return (
    <Button
      variant="outline"
      size="sm"
      onClick={() => handleSwitch(nextLocale)}
      aria-label={`${label}: ${LOCALE_LABELS[nextLocale].native}`}
      className="gap-1.5"
    >
      <Languages className="h-4 w-4" aria-hidden="true" />
      <span lang={nextLocale}>{LOCALE_LABELS[nextLocale].native}</span>
    </Button>
  );
}
