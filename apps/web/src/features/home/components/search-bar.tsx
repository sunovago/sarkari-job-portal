"use client";

import * as React from "react";
import { Loader2, Search, X } from "lucide-react";
import type { SearchResultItem } from "@sarkari/shared";
import type { Locale } from "@/i18n/config";
import { searchPortalContent } from "@/services/search.service";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface SearchBarProps {
  locale: Locale;
  label: string;
  placeholder: string;
  submitLabel: string;
  clearLabel: string;
  loadingLabel: string;
  emptyLabel: string;
  pendingApiLabel: string;
  errorLabel: string;
}

export function SearchBar({
  locale,
  label,
  placeholder,
  submitLabel,
  clearLabel,
  loadingLabel,
  emptyLabel,
  pendingApiLabel,
  errorLabel,
}: SearchBarProps) {
  const inputId = "portal-search-input";
  const statusId = "portal-search-status";
  const [query, setQuery] = React.useState("");
  const [isLoading, setIsLoading] = React.useState(false);
  const [statusMessage, setStatusMessage] = React.useState<string | null>(null);
  const [results, setResults] = React.useState<SearchResultItem[]>([]);
  const [hasError, setHasError] = React.useState(false);
  const inputRef = React.useRef<HTMLInputElement>(null);

  async function runSearch(searchText: string) {
    const trimmed = searchText.trim();
    if (!trimmed) {
      setResults([]);
      setStatusMessage(null);
      setHasError(false);
      return;
    }

    setIsLoading(true);
    setHasError(false);

    try {
      const response = await searchPortalContent({ query: trimmed, locale });
      setResults(response.data.items);
      if (response.status === "pending_backend") {
        setStatusMessage(pendingApiLabel);
      } else if (response.data.items.length === 0) {
        setStatusMessage(emptyLabel);
      } else {
        setStatusMessage(null);
      }
    } catch {
      setHasError(true);
      setStatusMessage(errorLabel);
    } finally {
      setIsLoading(false);
    }
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void runSearch(query);
  }

  function handleKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
    if (event.key === "Enter" && (event.nativeEvent.isComposing || event.keyCode === 229)) {
      event.preventDefault();
    }
  }

  function handleClear() {
    setQuery("");
    setResults([]);
    setStatusMessage(null);
    setHasError(false);
    inputRef.current?.focus();
  }

  return (
    <div id="portal-search" className="w-full max-w-2xl space-y-2">
      <form role="search" onSubmit={handleSubmit} className="flex flex-col gap-2 sm:flex-row">
        <label htmlFor={inputId} className="sr-only">
          {label}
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
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={placeholder}
            aria-describedby={statusMessage ? statusId : undefined}
            className="h-11 pl-10 pr-10"
          />
          {query.length > 0 ? (
            <button
              type="button"
              onClick={handleClear}
              aria-label={clearLabel}
              className="absolute right-2 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-sm text-muted-foreground hover:bg-muted hover:text-foreground"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          ) : null}
        </div>
        <Button type="submit" size="lg" disabled={isLoading} className="h-11 shrink-0">
          {isLoading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              <span>{loadingLabel}</span>
            </>
          ) : (
            <>
              <Search className="h-4 w-4" aria-hidden="true" />
              <span>{submitLabel}</span>
            </>
          )}
        </Button>
      </form>

      {statusMessage ? (
        <p
          id={statusId}
          role="status"
          aria-live="polite"
          className={`rounded-md border px-3 py-2 text-xs leading-relaxed sm:text-sm ${
            hasError
              ? "border-destructive/40 bg-destructive/10 text-destructive"
              : "border-border bg-muted/60 text-muted-foreground"
          }`}
        >
          {statusMessage}
        </p>
      ) : null}

      {results.length > 0 ? (
        <ul className="divide-y rounded-md border bg-card">
          {results.map((item) => (
            <li key={item.id} className="p-3 text-sm">
              {item.title}
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
