import { Calendar } from "lucide-react";
import type { AnswerKeyDetail } from "@sarkari/shared";
import type { Dictionary } from "@/i18n/get-dictionary";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface AnswerKeyImportantDatesProps {
  answerKey: AnswerKeyDetail;
  dict: Dictionary;
}

export function AnswerKeyImportantDates({ answerKey, dict }: AnswerKeyImportantDatesProps) {
  const rows = [
    { label: dict.answerKeysModule.detail.examDate, value: answerKey.examinationDate },
    { label: dict.answerKeysModule.detail.provisionalDate, value: answerKey.provisionalReleaseDate },
    { label: dict.answerKeysModule.detail.objectionStart, value: answerKey.objectionStartDate },
    { label: dict.answerKeysModule.detail.objectionEnd, value: answerKey.objectionEndDate },
    { label: dict.answerKeysModule.detail.finalDate, value: answerKey.finalReleaseDate },
  ].filter((row): row is { label: string; value: string } => Boolean(row.value));

  if (rows.length === 0) {
    return null;
  }

  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex items-center gap-2">
          <Calendar className="h-5 w-5 text-primary" aria-hidden="true" />
          <CardTitle>{dict.answerKeysModule.detail.importantDatesTitle}</CardTitle>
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
