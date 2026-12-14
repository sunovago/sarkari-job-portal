"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Search, X } from "lucide-react";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/get-dictionary";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  buildSearchUrl,
  MAX_SEARCH_QUERY_LENGTH,
  type ParsedSearchState,
} from "@/features/search/lib/search-params";

interface GlobalSearchInputProps {
  locale: Locale;
  dict: Dictionary;
  state: ParsedSearchState;
}

export function GlobalSearchInput({ locale, dict, state }: GlobalSearchInputProps) {
  const inputId = React.useId();
  const [value, setValue] = React.useState(state.q);
  const router = useRouter();
  const inputRef = React.useRef<HTMLInputElement>(null);
  const timerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);

  React.useEffect(() => {
    setValue(state.q);
  }, [state.q]);

  React.useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  function navigateWithQuery(nextQuery: string) {
    if (timerRef.current) clearTimeout(timerRef.current);
    const url = buildSearchUrl(locale, state, { q: nextQuery }, { resetPage: true });
    router.push(url);
  }

  function handleChange(event: React.ChangeEvent<HTMLInputElement>) {
    const nextVal = event.target.value.slice(0, MAX_SEARCH_QUERY_LENGTH);
    setValue(nextVal);
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => {
      const url = buildSearchUrl(locale, state, { q: nextVal }, { resetPage: true });
      router.push(url);
    }, 350);
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    navigateWithQuery(value);
  }

  function handleKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
    if (event.key === "Enter" && (event.nativeEvent.isComposing || event.keyCode === 229)) {
      event.preventDefault();
    }
  }

  function handleClear() {
    setValue("");
    navigateWithQuery("");
    inputRef.current?.focus();
  }

  const quickSuggestions = [
    { label: dict.categories.items.ssc.name, href: `/${locale}/exams/ssc` },
    { label: dict.categories.items.railway.name, href: `/${locale}/exams/railway` },
    { label: dict.categories.items.banking.name, href: `/${locale}/exams/banking` },
    { label: dict.categories.items.upsc.name, href: `/${locale}/exams/upsc` },
    { label: dict.categoriesModule.qualificationPageTitle, href: `/${locale}/qualification` },
  ];

  return (
    <div className="space-y-3">
      <form role="search" onSubmit={handleSubmit} className="flex flex-col gap-2 sm:flex-row">
        <label htmlFor={inputId} className="sr-only">
          {dict.searchModule.searchLabel}
        </label>
        <div className="relative flex-1">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
          <Input
            ref={inputRef}
            id={inputId}
            type="search"
            value={value}
            maxLength={MAX_SEARCH_QUERY_LENGTH}
            onChange={handleChange}
            onKeyDown={handleKeyDown}
            placeholder={dict.searchModule.searchPlaceholder}
            className="h-11 pl-10 pr-10"
          />
          {value.length > 0 ? (
            <button
              type="button"
              onClick={handleClear}
              aria-label={dict.searchModule.clearButton}
              className="absolute right-2 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-sm text-muted-foreground hover:bg-muted hover:text-foreground"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          ) : null}
        </div>
        <Button type="submit" size="lg" className="h-11 shrink-0">
          {dict.searchModule.searchButton}
        </Button>
      </form>

      <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
        <span>{dict.searchModule.suggestionsNote}</span>
        {quickSuggestions.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className="rounded-full border bg-muted/50 px-2.5 py-1 font-medium text-foreground transition-colors hover:border-primary hover:text-primary"
          >
            {item.label}
          </Link>
        ))}
      </div>
    </div>
  );
}
