import Link from "next/link";
import { ArrowRight, Building2, Calendar, ExternalLink } from "lucide-react";
import type { AdmitCardItemData } from "@sarkari/shared";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/get-dictionary";
import { SAFE_EXTERNAL_LINK_PROPS, sanitizeExternalUrl } from "@/lib/url-safety";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { AdmitCardStatusBadge } from "@/features/admit-cards/components/admit-card-status-badge";

interface AdmitCardCardProps {
  admitCard: AdmitCardItemData;
  locale: Locale;
  dict: Dictionary;
}

export function AdmitCardCard({ admitCard, locale, dict }: AdmitCardCardProps) {
  const detailHref = `/${locale}/admit-cards/${encodeURIComponent(admitCard.slug)}`;
  const safeDownloadUrl = sanitizeExternalUrl(admitCard.downloadUrl);

  return (
    <Card className="flex h-full flex-col justify-between transition-colors hover:border-primary/60">
      <CardHeader className="space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <AdmitCardStatusBadge status={admitCard.admitCardStatus} dict={dict} />
          <Badge variant="outline">{dict.jobsModule.categories[admitCard.category]}</Badge>
        </div>

        <CardTitle className="break-words text-base leading-snug sm:text-lg">
          <Link href={detailHref} className="hover:text-primary hover:underline">
            {admitCard.examinationName || admitCard.title}
          </Link>
        </CardTitle>

        {admitCard.organization || admitCard.recruitmentBoard ? (
          <p className="flex items-start gap-1.5 text-xs text-muted-foreground sm:text-sm">
            <Building2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <span>
              {[admitCard.organization, admitCard.recruitmentBoard].filter(Boolean).join(" • ")}
            </span>
          </p>
        ) : null}
      </CardHeader>

      <CardContent className="space-y-1.5 text-xs text-muted-foreground sm:text-sm">
        {admitCard.examinationYear !== null ? (
          <p>
            {dict.admitCardsModule.card.examYear}:{" "}
            <strong className="text-foreground">{admitCard.examinationYear}</strong>
          </p>
        ) : null}
        {admitCard.releaseDate ? (
          <p className="flex items-center gap-1.5">
            <Calendar className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>
              {dict.admitCardsModule.card.releaseDate}: {admitCard.releaseDate}
            </span>
          </p>
        ) : null}
        {admitCard.examinationDate ? (
          <p className="flex items-center gap-1.5">
            <Calendar className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>
              {dict.admitCardsModule.card.examDate}:{" "}
              <strong className="text-foreground">{admitCard.examinationDate}</strong>
            </span>
          </p>
        ) : null}
      </CardContent>

      <CardFooter className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href={detailHref}
          className="inline-flex items-center gap-1 text-sm font-semibold text-primary hover:underline"
        >
          <span>{dict.admitCardsModule.card.viewDetails}</span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>

        {safeDownloadUrl ? (
          <a
            href={safeDownloadUrl}
            {...SAFE_EXTERNAL_LINK_PROPS}
            className="inline-flex items-center gap-1 text-xs font-semibold text-accent hover:underline sm:text-sm"
          >
            <span>{dict.admitCardsModule.card.download}</span>
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
        ) : null}
      </CardFooter>
    </Card>
  );
}
