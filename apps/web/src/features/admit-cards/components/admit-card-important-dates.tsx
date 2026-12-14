import { Calendar } from "lucide-react";
import type { AdmitCardDetail } from "@sarkari/shared";
import type { Dictionary } from "@/i18n/get-dictionary";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface AdmitCardImportantDatesProps {
  admitCard: AdmitCardDetail;
  dict: Dictionary;
}

export function AdmitCardImportantDates({ admitCard, dict }: AdmitCardImportantDatesProps) {
  const rows = [
    { label: dict.admitCardsModule.detail.applicationDate, value: admitCard.applicationDate },
    { label: dict.admitCardsModule.detail.releaseDate, value: admitCard.releaseDate },
    { label: dict.admitCardsModule.detail.examDate, value: admitCard.examinationDate },
    { label: dict.admitCardsModule.detail.shiftDetails, value: admitCard.shiftDetails },
    { label: dict.admitCardsModule.detail.reportingTime, value: admitCard.reportingTime },
  ].filter((row): row is { label: string; value: string } => Boolean(row.value));

  if (rows.length === 0) {
    return null;
  }

  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex items-center gap-2">
          <Calendar className="h-5 w-5 text-primary" aria-hidden="true" />
          <CardTitle>{dict.admitCardsModule.detail.importantDatesTitle}</CardTitle>
        </div>
      </CardHeader>
      <CardContent>
        <dl className="divide-y text-sm">
          {rows.map((row) => (
            <div key={row.label} className="flex flex-wrap justify-between gap-2 py-2.5">
              <dt className="font-medium text-muted-foreground">{row.label}</dt>
              <dd className="font-semibold text-foreground">{row.value}</dd>
            </div>
          ))}
        </dl>
      </CardContent>
    </Card>
  );
}
