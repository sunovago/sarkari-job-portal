import { FileCheck2 } from "lucide-react";
import type { AdmitCardSummary } from "@sarkari/shared";
import type { Dictionary } from "@/i18n/get-dictionary";
import { EmptyState } from "@/components/shared/status-state";
import { SectionHeading } from "@/components/ui/section-heading";
import { AdmitCardItem } from "@/features/home/components/admit-card-item";

interface AdmitCardsSectionProps {
  admitCards: AdmitCardSummary[];
  dict: Dictionary;
}

export function AdmitCardsSection({ admitCards, dict }: AdmitCardsSectionProps) {
  return (
    <section
      id="admit-cards"
      aria-labelledby="admit-cards-heading"
      className="space-y-4 scroll-mt-20"
    >
      <SectionHeading
        id="admit-cards-heading"
        title={dict.admitCards.sectionTitle}
        description={dict.admitCards.sectionDescription}
        icon={<FileCheck2 className="h-5 w-5" aria-hidden="true" />}
      />

      {admitCards.length === 0 ? (
        <EmptyState
          title={dict.admitCards.emptyTitle}
          description={dict.admitCards.emptyDescription}
          icon={<FileCheck2 className="h-5 w-5" aria-hidden="true" />}
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {admitCards.map((item) => (
            <AdmitCardItem key={item.id} admitCard={item} dict={dict} />
          ))}
        </div>
      )}
    </section>
  );
}
