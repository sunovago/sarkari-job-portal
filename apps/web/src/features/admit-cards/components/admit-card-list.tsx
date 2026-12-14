import Link from "next/link";
import { FileCheck2 } from "lucide-react";
import type { AdmitCardItemData } from "@sarkari/shared";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/get-dictionary";
import { EmptyState, ErrorState } from "@/components/shared/status-state";
import { Button } from "@/components/ui/button";
import { AdmitCardCard } from "@/features/admit-cards/components/admit-card-card";

interface AdmitCardListProps {
  items: AdmitCardItemData[];
  status: "ok" | "unavailable" | "error";
  locale: Locale;
  dict: Dictionary;
  retryHref: string;
}

export function AdmitCardList({ items, status, locale, dict, retryHref }: AdmitCardListProps) {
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
        icon={<FileCheck2 className="h-5 w-5" aria-hidden="true" />}
      />
    );
  }

  if (items.length === 0) {
    return (
      <EmptyState
        title={dict.admitCardsModule.emptyTitle}
        description={dict.admitCardsModule.emptyDescription}
        icon={<FileCheck2 className="h-5 w-5" aria-hidden="true" />}
      />
    );
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {items.map((item) => (
        <AdmitCardCard key={item.id} admitCard={item} locale={locale} dict={dict} />
      ))}
    </div>
  );
}
