import { Building2 } from "lucide-react";
import type { AdmitCardDetail } from "@sarkari/shared";
import { env } from "@/config/env";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/get-dictionary";
import { Badge } from "@/components/ui/badge";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { AdmitCardDownloadSection } from "@/features/admit-cards/components/admit-card-download-section";
import { AdmitCardImportantDates } from "@/features/admit-cards/components/admit-card-important-dates";
import { AdmitCardInstructions } from "@/features/admit-cards/components/admit-card-instructions";
import { AdmitCardStatusBadge } from "@/features/admit-cards/components/admit-card-status-badge";
import { RelatedExaminations } from "@/features/examinations/components/related-examinations";
import { ShareJob } from "@/features/jobs/components/share-job";

interface AdmitCardDetailViewProps {
  admitCard: AdmitCardDetail;
  locale: Locale;
  dict: Dictionary;
}

export function AdmitCardDetailView({ admitCard, locale, dict }: AdmitCardDetailViewProps) {
  const canonicalUrl = `${env.appUrl}/${locale}/admit-cards/${encodeURIComponent(admitCard.slug)}`;

  return (
    <div className="container space-y-8 py-8 sm:py-10">
      <Breadcrumb
        ariaLabel={dict.common.breadcrumbLabel}
        items={[
          { label: dict.common.home, href: `/${locale}` },
          { label: dict.admitCardsModule.pageTitle, href: `/${locale}/admit-cards` },
          { label: admitCard.title },
        ]}
      />

      <header className="space-y-4 border-b pb-6">
        <div className="flex flex-wrap items-center gap-2">
          <AdmitCardStatusBadge status={admitCard.admitCardStatus} dict={dict} />
          <Badge variant="outline">{dict.jobsModule.categories[admitCard.category]}</Badge>
          {admitCard.examinationYear !== null ? (
            <Badge variant="secondary">{admitCard.examinationYear}</Badge>
          ) : null}
        </div>

        <h1 className="break-words text-2xl font-bold leading-tight tracking-tight text-foreground sm:text-3xl">
          {admitCard.title}
        </h1>

        {admitCard.organization || admitCard.recruitmentBoard ? (
          <p className="flex items-center gap-1.5 text-sm text-muted-foreground">
            <Building2 className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>
              {[admitCard.organization, admitCard.recruitmentBoard].filter(Boolean).join(" • ")}
            </span>
          </p>
        ) : null}
      </header>

      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_320px] lg:items-start">
        <div className="min-w-0 space-y-6">
          {admitCard.shortDescription ? (
            <Card>
              <CardHeader className="pb-3">
                <CardTitle>{dict.admitCardsModule.detail.examInfoTitle}</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
                  {admitCard.shortDescription}
                </p>
              </CardContent>
            </Card>
          ) : null}

          <AdmitCardImportantDates admitCard={admitCard} dict={dict} />
          <AdmitCardDownloadSection admitCard={admitCard} dict={dict} />
          <AdmitCardInstructions admitCard={admitCard} dict={dict} />
          <RelatedExaminations
            items={[admitCard.relatedJob, admitCard.relatedResult, admitCard.relatedAnswerKey]}
            locale={locale}
            dict={dict}
          />
        </div>

        <aside className="space-y-6">
          <ShareJob title={admitCard.title} url={canonicalUrl} dict={dict} />
        </aside>
      </div>
    </div>
  );
}
