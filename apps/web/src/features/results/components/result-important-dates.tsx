import { Calendar } from "lucide-react";
import type { ResultDetail } from "@sarkari/shared";
import type { Dictionary } from "@/i18n/get-dictionary";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface ResultImportantDatesProps {
  result: ResultDetail;
  dict: Dictionary;
}

export function ResultImportantDates({ result, dict }: ResultImportantDatesProps) {
  const rows = [
    { label: dict.resultsModule.detail.examDate, value: result.examinationDate },
    { label: dict.resultsModule.detail.declarationDate, value: result.publishedAt },
    { label: dict.resultsModule.detail.scoreCardDate, value: result.scoreCardDate },
    { label: dict.resultsModule.detail.dvDate, value: result.documentVerificationDate },
  ].filter((row): row is { label: string; value: string } => Boolean(row.value));

  if (rows.length === 0) {
    return null;
  }

  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex items-center gap-2">
          <Calendar className="h-5 w-5 text-primary" aria-hidden="true" />
          <CardTitle>{dict.resultsModule.detail.importantDatesTitle}</CardTitle>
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
