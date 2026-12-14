import Link from "next/link";
import { ArrowRight, Building2, Calendar, ExternalLink } from "lucide-react";
import type { AnswerKeyItemData } from "@sarkari/shared";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/get-dictionary";
import { SAFE_EXTERNAL_LINK_PROPS, sanitizeExternalUrl } from "@/lib/url-safety";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { AnswerKeyStatusBadge } from "@/features/answer-keys/components/answer-key-status-badge";

interface AnswerKeyCardProps {
  answerKey: AnswerKeyItemData;
  locale: Locale;
  dict: Dictionary;
}

export function AnswerKeyCard({ answerKey, locale, dict }: AnswerKeyCardProps) {
  const detailHref = `/${locale}/answer-keys/${encodeURIComponent(answerKey.slug)}`;
  const safeDownloadUrl = sanitizeExternalUrl(answerKey.downloadUrl);

  return (
    <Card className="flex h-full flex-col justify-between transition-colors hover:border-primary/60">
      <CardHeader className="space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <AnswerKeyStatusBadge status={answerKey.answerKeyStatus} dict={dict} />
          <Badge variant="outline">{dict.answerKeysModule.types[answerKey.answerKeyType]}</Badge>
        </div>

        <CardTitle className="break-words text-base leading-snug sm:text-lg">
          <Link href={detailHref} className="hover:text-primary hover:underline">
            {answerKey.examinationName || answerKey.title}
          </Link>
        </CardTitle>

        {answerKey.organization ? (
          <p className="flex items-start gap-1.5 text-xs text-muted-foreground sm:text-sm">
            <Building2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{answerKey.organization}</span>
          </p>
        ) : null}
      </CardHeader>

      <CardContent className="space-y-1.5 text-xs text-muted-foreground sm:text-sm">
        {answerKey.examinationYear !== null ? (
          <p>
            {dict.answerKeysModule.card.examYear}:{" "}
            <strong className="text-foreground">{answerKey.examinationYear}</strong>
            {answerKey.examinationStage ? ` • ${answerKey.examinationStage}` : ""}
          </p>
        ) : null}
        {answerKey.publishedAt ? (
          <p className="flex items-center gap-1.5">
            <Calendar className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>
              {dict.answerKeysModule.card.publishedAt}: {answerKey.publishedAt}
            </span>
          </p>
        ) : null}
        {answerKey.objectionEndDate ? (
          <p className="flex items-center gap-1.5">
            <Calendar className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>
              {dict.answerKeysModule.card.objectionDeadline}:{" "}
              <strong className="text-foreground">{answerKey.objectionEndDate}</strong>
            </span>
          </p>
        ) : null}
      </CardContent>

      <CardFooter className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href={detailHref}
          className="inline-flex items-center gap-1 text-sm font-semibold text-primary hover:underline"
        >
          <span>{dict.answerKeysModule.card.viewDetails}</span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>

        {safeDownloadUrl ? (
          <a
            href={safeDownloadUrl}
            {...SAFE_EXTERNAL_LINK_PROPS}
            className="inline-flex items-center gap-1 text-xs font-semibold text-accent hover:underline sm:text-sm"
          >
            <span>{dict.answerKeysModule.card.download}</span>
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
        ) : null}
      </CardFooter>
    </Card>
  );
}
