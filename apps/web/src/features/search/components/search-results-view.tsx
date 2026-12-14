import Link from "next/link";
import { Search } from "lucide-react";
import type { GlobalSearchResponse } from "@sarkari/shared";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/get-dictionary";
import { EmptyState, ErrorState } from "@/components/shared/status-state";
import { Button } from "@/components/ui/button";
import { SectionHeading } from "@/components/ui/section-heading";
import { AdmitCardCard } from "@/features/admit-cards/components/admit-card-card";
import { AnswerKeyCard } from "@/features/answer-keys/components/answer-key-card";
import { CategoryCard } from "@/features/categories/components/category-card";
import { EXAMINATION_CATEGORIES } from "@/features/categories/data/category-registry";
import { JobCard } from "@/features/jobs/components/job-card";
import { ResultCard } from "@/features/results/components/result-card";
import { buildSearchUrl, type ParsedSearchState } from "@/features/search/lib/search-params";

interface SearchResultsViewProps {
  locale: Locale;
  dict: Dictionary;
  state: ParsedSearchState;
  status: "ok" | "unavailable" | "error";
  data: GlobalSearchResponse;
}

export function SearchResultsView({
  locale,
  dict,
  state,
  status,
  data,
}: SearchResultsViewProps) {
  const retryHref = buildSearchUrl(locale, state);

  if (status === "error") {
    return (
      <ErrorState
        title={dict.searchModule.errorTitle}
        description={dict.searchModule.errorDescription}
        action={
          <Link href={retryHref}>
            <Button variant="outline">{dict.common.retry}</Button>
          </Link>
        }
      />
    );
  }

  const jobs = data?.jobs ?? [];
  const results = data?.results ?? [];
  const admitCards = data?.admitCards ?? [];
  const answerKeys = data?.answerKeys ?? [];

  const hasResults =
    jobs.length > 0 ||
    results.length > 0 ||
    admitCards.length > 0 ||
    answerKeys.length > 0;

  if (status === "unavailable" || !hasResults) {
    return (
      <div className="space-y-8">
        <EmptyState
          title={
            status === "unavailable"
              ? dict.searchModule.unavailableTitle
              : dict.searchModule.noResultsTitle
          }
          description={
            status === "unavailable"
              ? dict.searchModule.unavailableDescription
              : dict.searchModule.noResultsDescription
          }
          icon={<Search className="h-5 w-5" aria-hidden="true" />}
        />

        <section className="space-y-4">
          <SectionHeading title={dict.searchModule.suggestedCategoriesTitle} />
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {EXAMINATION_CATEGORIES.slice(0, 6).map((cat) => (
              <CategoryCard key={cat.id} category={cat} locale={locale} dict={dict} />
            ))}
          </div>
        </section>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {data.jobs.length > 0 ? (
        <section className="space-y-4">
          <SectionHeading title={dict.searchModule.tabs.jobs} />
          <div className="grid gap-4 sm:grid-cols-2">
            {data.jobs.map((job) => (
              <JobCard key={job.id} job={job} locale={locale} dict={dict} />
            ))}
          </div>
        </section>
      ) : null}

      {data.results.length > 0 ? (
        <section className="space-y-4">
          <SectionHeading title={dict.searchModule.tabs.results} />
          <div className="grid gap-4 sm:grid-cols-2">
            {data.results.map((res) => (
              <ResultCard key={res.id} result={res} locale={locale} dict={dict} />
            ))}
          </div>
        </section>
      ) : null}

      {data.admitCards.length > 0 ? (
        <section className="space-y-4">
          <SectionHeading title={dict.searchModule.tabs.admit_cards} />
          <div className="grid gap-4 sm:grid-cols-2">
            {data.admitCards.map((ac) => (
              <AdmitCardCard key={ac.id} admitCard={ac} locale={locale} dict={dict} />
            ))}
          </div>
        </section>
      ) : null}

      {data.answerKeys.length > 0 ? (
        <section className="space-y-4">
          <SectionHeading title={dict.searchModule.tabs.answer_keys} />
          <div className="grid gap-4 sm:grid-cols-2">
            {data.answerKeys.map((ak) => (
              <AnswerKeyCard key={ak.id} answerKey={ak} locale={locale} dict={dict} />
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}
