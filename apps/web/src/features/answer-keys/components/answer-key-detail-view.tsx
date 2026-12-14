import { Building2 } from "lucide-react";
import type { AnswerKeyDetail } from "@sarkari/shared";
import { env } from "@/config/env";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/get-dictionary";
import { Badge } from "@/components/ui/badge";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { AnswerKeyDocumentList } from "@/features/answer-keys/components/answer-key-document-list";
import { AnswerKeyImportantDates } from "@/features/answer-keys/components/answer-key-important-dates";
import { AnswerKeyObjectionSection } from "@/features/answer-keys/components/answer-key-objection-section";
import { AnswerKeyStatusBadge } from "@/features/answer-keys/components/answer-key-status-badge";
import { RelatedExaminations } from "@/features/examinations/components/related-examinations";
import { ShareJob } from "@/features/jobs/components/share-job";

interface AnswerKeyDetailViewProps {
  answerKey: AnswerKeyDetail;
  locale: Locale;
  dict: Dictionary;
}

export function AnswerKeyDetailView({ answerKey, locale, dict }: AnswerKeyDetailViewProps) {
  const canonicalUrl = `${env.appUrl}/${locale}/answer-keys/${encodeURIComponent(answerKey.slug)}`;

  return (
    <div className="container space-y-8 py-8 sm:py-10">
      <Breadcrumb
        ariaLabel={dict.common.breadcrumbLabel}
        items={[
          { label: dict.common.home, href: `/${locale}` },
          { label: dict.answerKeysModule.pageTitle, href: `/${locale}/answer-keys` },
          { label: answerKey.title },
        ]}
      />

      <header className="space-y-4 border-b pb-6">
        <div className="flex flex-wrap items-center gap-2">
          <AnswerKeyStatusBadge status={answerKey.answerKeyStatus} dict={dict} />
          <Badge variant="outline">{dict.answerKeysModule.types[answerKey.answerKeyType]}</Badge>
          {answerKey.examinationYear !== null ? (
            <Badge variant="secondary">{answerKey.examinationYear}</Badge>
          ) : null}
        </div>

        <h1 className="break-words text-2xl font-bold leading-tight tracking-tight text-foreground sm:text-3xl">
          {answerKey.title}
        </h1>

        {answerKey.organization ? (
          <p className="flex items-center gap-1.5 text-sm text-muted-foreground">
            <Building2 className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{answerKey.organization}</span>
          </p>
        ) : null}
      </header>

      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_320px] lg:items-start">
        <div className="min-w-0 space-y-6">
          {answerKey.shortDescription || answerKey.availablePaperSets.length > 0 ? (
            <Card>
              <CardHeader className="pb-3">
                <CardTitle>{dict.answerKeysModule.detail.examInfoTitle}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 text-sm">
                {answerKey.shortDescription ? (
                  <p className="leading-relaxed text-muted-foreground sm:text-base">
                    {answerKey.shortDescription}
                  </p>
                ) : null}
                {answerKey.availablePaperSets.length > 0 ? (
                  <p>
                    <strong className="text-foreground">
                      {dict.answerKeysModule.detail.paperSetsLabel}:{" "}
                    </strong>
                    <span className="text-muted-foreground">
                      {answerKey.availablePaperSets.join(", ")}
                    </span>
                  </p>
                ) : null}
              </CardContent>
            </Card>
          ) : null}

          <AnswerKeyImportantDates answerKey={answerKey} dict={dict} />
          <AnswerKeyDocumentList answerKey={answerKey} dict={dict} />
          <AnswerKeyObjectionSection answerKey={answerKey} dict={dict} />
          <RelatedExaminations
            items={[answerKey.relatedJob, answerKey.relatedAdmitCard, answerKey.relatedResult]}
            locale={locale}
            dict={dict}
          />
        </div>

        <aside className="space-y-6">
          <ShareJob title={answerKey.title} url={canonicalUrl} dict={dict} />
        </aside>
      </div>
    </div>
  );
}
