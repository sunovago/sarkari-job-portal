import { Award } from "lucide-react";
import type { ResultSummary } from "@sarkari/shared";
import type { Dictionary } from "@/i18n/get-dictionary";
import { EmptyState } from "@/components/shared/status-state";
import { SectionHeading } from "@/components/ui/section-heading";
import { ResultCard } from "@/features/home/components/result-card";

interface LatestResultsSectionProps {
  results: ResultSummary[];
  dict: Dictionary;
}

export function LatestResultsSection({ results, dict }: LatestResultsSectionProps) {
  return (
    <section
      id="latest-results"
      aria-labelledby="latest-results-heading"
      className="space-y-4 scroll-mt-20"
    >
      <SectionHeading
        id="latest-results-heading"
        title={dict.results.sectionTitle}
        description={dict.results.sectionDescription}
        icon={<Award className="h-5 w-5" aria-hidden="true" />}
      />

      {results.length === 0 ? (
        <EmptyState
          title={dict.results.emptyTitle}
          description={dict.results.emptyDescription}
          icon={<Award className="h-5 w-5" aria-hidden="true" />}
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {results.map((result) => (
            <ResultCard key={result.id} result={result} dict={dict} />
          ))}
        </div>
      )}
    </section>
  );
}
