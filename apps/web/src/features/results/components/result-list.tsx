import Link from "next/link";
import { Award } from "lucide-react";
import type { ResultItem } from "@sarkari/shared";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/get-dictionary";
import { EmptyState, ErrorState } from "@/components/shared/status-state";
import { Button } from "@/components/ui/button";
import { ResultCard } from "@/features/results/components/result-card";

interface ResultListProps {
  items: ResultItem[];
  status: "ok" | "unavailable" | "error";
  locale: Locale;
  dict: Dictionary;
  retryHref: string;
}

export function ResultList({ items, status, locale, dict, retryHref }: ResultListProps) {
  if (status === "error") {
    return (
      <ErrorState
        title={dict.examCommon.loadErrorTitle}
        description={dict.examCommon.loadErrorDesc}
        action={
          <Link href={retryHref}>
            <Button variant="outline">{dict.common.retry}</Button>
          </Link>
        }
      />
    );
  }

  if (status === "unavailable") {
    return (
      <EmptyState
        title={dict.examCommon.serviceUnavailableTitle}
        description={dict.examCommon.serviceUnavailableDesc}
        icon={<Award className="h-5 w-5" aria-hidden="true" />}
      />
    );
  }

  if (items.length === 0) {
    return (
      <EmptyState
        title={dict.resultsModule.emptyTitle}
        description={dict.resultsModule.emptyDescription}
        icon={<Award className="h-5 w-5" aria-hidden="true" />}
      />
    );
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {items.map((item) => (
        <ResultCard key={item.id} result={item} locale={locale} dict={dict} />
      ))}
    </div>
  );
}
