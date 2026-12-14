import { Building2, Clock } from "lucide-react";
import type { ResultDetail } from "@sarkari/shared";
import { env } from "@/config/env";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/get-dictionary";
import { Badge } from "@/components/ui/badge";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { RelatedExaminations } from "@/features/examinations/components/related-examinations";
import { ShareJob } from "@/features/jobs/components/share-job";
import { ResultCutoffTable } from "@/features/results/components/result-cutoff-table";
import { ResultImportantDates } from "@/features/results/components/result-important-dates";
import { ResultImportantLinks } from "@/features/results/components/result-important-links";
import { ResultStatusBadge } from "@/features/results/components/result-status-badge";

interface ResultDetailViewProps {
  result: ResultDetail;
  locale: Locale;
  dict: Dictionary;
}

export function ResultDetailView({ result, locale, dict }: ResultDetailViewProps) {
  const canonicalUrl = `${env.appUrl}/${locale}/results/${encodeURIComponent(result.slug)}`;

  return (
    <div className="container space-y-8 py-8 sm:py-10">
      <Breadcrumb
        ariaLabel={dict.common.breadcrumbLabel}
        items={[
          { label: dict.common.home, href: `/${locale}` },
          { label: dict.resultsModule.pageTitle, href: `/${locale}/results` },
          { label: result.title },
        ]}
      />

      <header className="space-y-4 border-b pb-6">
        <div className="flex flex-wrap items-center gap-2">
          <ResultStatusBadge status={result.resultStatus} dict={dict} />
          <Badge variant="outline">{dict.resultsModule.types[result.resultType]}</Badge>
          {result.examinationYear !== null ? (
            <Badge variant="secondary">{result.examinationYear}</Badge>
          ) : null}
        </div>

        <h1 className="break-words text-2xl font-bold leading-tight tracking-tight text-foreground sm:text-3xl">
          {result.title}
        </h1>

        <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-muted-foreground">
          {result.organization || result.recruitmentBoard ? (
            <p className="flex items-center gap-1.5">
              <Building2 className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{[result.organization, result.recruitmentBoard].filter(Boolean).join(" • ")}</span>
            </p>
          ) : null}
          {result.lastUpdated ? (
            <p className="flex items-center gap-1.5">
              <Clock className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>
                {dict.resultsModule.card.lastUpdated}: {result.lastUpdated}
              </span>
            </p>
          ) : null}
        </div>
      </header>

      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_320px] lg:items-start">
        <div className="min-w-0 space-y-6">
          {result.shortDescription ? (
            <Card>
              <CardHeader className="pb-3">
                <CardTitle>{dict.resultsModule.detail.summaryTitle}</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
                  {result.shortDescription}
                </p>
              </CardContent>
            </Card>
          ) : null}

          <ResultImportantDates result={result} dict={dict} />

          {result.accessInstructions.length > 0 ? (
            <Card>
              <CardHeader className="pb-3">
                <CardTitle>{dict.resultsModule.detail.accessInstructionsTitle}</CardTitle>
              </CardHeader>
              <CardContent>
                <ol className="list-decimal space-y-1.5 pl-5 text-sm text-muted-foreground">
                  {result.accessInstructions.map((step) => (
                    <li key={step}>{step}</li>
                  ))}
                </ol>
              </CardContent>
            </Card>
          ) : null}

          <ResultCutoffTable result={result} dict={dict} />
          <ResultImportantLinks result={result} dict={dict} />
          <RelatedExaminations
            items={[result.relatedJob, result.relatedAdmitCard, result.relatedAnswerKey]}
            locale={locale}
            dict={dict}
          />
        </div>

        <aside className="space-y-6">
          <ShareJob title={result.title} url={canonicalUrl} dict={dict} />
        </aside>
      </div>
    </div>
  );
}
