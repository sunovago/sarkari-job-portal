import { Calendar } from "lucide-react";
import type { JobDetail } from "@sarkari/shared";
import type { Dictionary } from "@/i18n/get-dictionary";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface JobImportantDatesProps {
  job: JobDetail;
  dict: Dictionary;
}

export function JobImportantDates({ job, dict }: JobImportantDatesProps) {
  const rows = [
    { label: dict.jobsModule.detail.dates.notificationDate, value: job.notificationDate },
    { label: dict.jobsModule.detail.dates.applicationStartDate, value: job.applicationStartDate },
    { label: dict.jobsModule.detail.dates.applicationEndDate, value: job.applicationEndDate },
    { label: dict.jobsModule.detail.dates.feePaymentLastDate, value: job.feePaymentLastDate },
    { label: dict.jobsModule.detail.dates.correctionWindow, value: job.correctionWindow },
    { label: dict.jobsModule.detail.dates.admitCardDate, value: job.admitCardDate },
    { label: dict.jobsModule.detail.dates.examDate, value: job.examDate },
  ].filter((row): row is { label: string; value: string } => Boolean(row.value));

  if (rows.length === 0) {
    return null;
  }

  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex items-center gap-2">
          <Calendar className="h-5 w-5 text-primary" aria-hidden="true" />
          <CardTitle>{dict.jobsModule.detail.importantDatesTitle}</CardTitle>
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
