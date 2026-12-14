import Link from "next/link";
import { ArrowRight, Building2, Calendar, ExternalLink } from "lucide-react";
import type { ResultItem } from "@sarkari/shared";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/get-dictionary";
import { SAFE_EXTERNAL_LINK_PROPS, sanitizeExternalUrl } from "@/lib/url-safety";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { ResultStatusBadge } from "@/features/results/components/result-status-badge";

interface ResultCardProps {
  result: ResultItem;
  locale: Locale;
  dict: Dictionary;
}

export function ResultCard({ result, locale, dict }: ResultCardProps) {
  const detailHref = `/${locale}/results/${encodeURIComponent(result.slug)}`;
  const safeDirectUrl = sanitizeExternalUrl(result.resultUrl);

  return (
    <Card className="flex h-full flex-col justify-between transition-colors hover:border-primary/60">
      <CardHeader className="space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <ResultStatusBadge status={result.resultStatus} dict={dict} />
          <Badge variant="outline">{dict.resultsModule.types[result.resultType]}</Badge>
        </div>

        <CardTitle className="break-words text-base leading-snug sm:text-lg">
          <Link href={detailHref} className="hover:text-primary hover:underline">
            {result.examinationName || result.title}
          </Link>
        </CardTitle>

        {result.organization || result.recruitmentBoard ? (
          <p className="flex items-start gap-1.5 text-xs text-muted-foreground sm:text-sm">
            <Building2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{[result.organization, result.recruitmentBoard].filter(Boolean).join(" • ")}</span>
          </p>
        ) : null}
      </CardHeader>

      <CardContent className="space-y-1.5 text-xs text-muted-foreground sm:text-sm">
        {result.examinationYear !== null ? (
          <p>
            {dict.resultsModule.card.examYear}:{" "}
            <strong className="text-foreground">{result.examinationYear}</strong>
          </p>
        ) : null}
        {result.publishedAt ? (
          <p className="flex items-center gap-1.5">
            <Calendar className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>
              {dict.resultsModule.card.publishedAt}: {result.publishedAt}
            </span>
          </p>
        ) : null}
        {result.lastUpdated ? (
          <p className="text-xs">
            {dict.resultsModule.card.lastUpdated}: {result.lastUpdated}
          </p>
        ) : null}
      </CardContent>

      <CardFooter className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href={detailHref}
          className="inline-flex items-center gap-1 text-sm font-semibold text-primary hover:underline"
        >
          <span>{dict.resultsModule.card.viewDetails}</span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>

        {safeDirectUrl ? (
          <a
            href={safeDirectUrl}
            {...SAFE_EXTERNAL_LINK_PROPS}
            className="inline-flex items-center gap-1 text-xs font-semibold text-accent hover:underline sm:text-sm"
          >
            <span>{dict.resultsModule.card.checkResult}</span>
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
        ) : null}
      </CardFooter>
    </Card>
  );
}
