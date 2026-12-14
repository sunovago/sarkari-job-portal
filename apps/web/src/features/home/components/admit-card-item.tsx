import Link from "next/link";
import { Building2, Calendar, Download } from "lucide-react";
import type { AdmitCardSummary } from "@sarkari/shared";
import type { Dictionary } from "@/i18n/get-dictionary";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";

interface AdmitCardItemProps {
  admitCard: AdmitCardSummary;
  dict: Dictionary;
}

export function AdmitCardItem({ admitCard, dict }: AdmitCardItemProps) {
  return (
    <Card className="flex h-full flex-col justify-between">
      <CardHeader className="space-y-2">
        <CardTitle>{admitCard.examName}</CardTitle>
        <p className="flex items-center gap-1.5 text-sm text-muted-foreground">
          <Building2 className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{admitCard.issuingAuthority}</span>
        </p>
      </CardHeader>

      <CardContent className="space-y-1.5 text-xs text-muted-foreground sm:text-sm">
        {admitCard.examDate ? (
          <p className="flex items-center gap-1.5">
            <Calendar className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>
              {dict.admitCards.examDateLabel}:{" "}
              <strong className="text-foreground">{admitCard.examDate}</strong>
            </span>
          </p>
        ) : null}
        <p className="flex items-center gap-1.5">
          <Calendar className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>
            {dict.admitCards.publishedLabel}: {admitCard.publishedAt}
          </span>
        </p>
      </CardContent>

      <CardFooter>
        <Link
          href={admitCard.downloadHref}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline"
        >
          <Download className="h-4 w-4" aria-hidden="true" />
          <span>{dict.common.download}</span>
        </Link>
      </CardFooter>
    </Card>
  );
}
