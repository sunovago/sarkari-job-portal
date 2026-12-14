import Link from "next/link";
import { KeyRound } from "lucide-react";
import type { AnswerKeyItemData } from "@sarkari/shared";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/get-dictionary";
import { EmptyState, ErrorState } from "@/components/shared/status-state";
import { Button } from "@/components/ui/button";
import { AnswerKeyCard } from "@/features/answer-keys/components/answer-key-card";

interface AnswerKeyListProps {
  items: AnswerKeyItemData[];
  status: "ok" | "unavailable" | "error";
  locale: Locale;
  dict: Dictionary;
  retryHref: string;
}

export function AnswerKeyList({ items, status, locale, dict, retryHref }: AnswerKeyListProps) {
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
        icon={<KeyRound className="h-5 w-5" aria-hidden="true" />}
      />
    );
  }

  if (items.length === 0) {
    return (
      <EmptyState
        title={dict.answerKeysModule.emptyTitle}
        description={dict.answerKeysModule.emptyDescription}
        icon={<KeyRound className="h-5 w-5" aria-hidden="true" />}
      />
    );
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {items.map((item) => (
        <AnswerKeyCard key={item.id} answerKey={item} locale={locale} dict={dict} />
      ))}
    </div>
  );
}
