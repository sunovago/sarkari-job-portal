import { UserCheck } from "lucide-react";
import type { JobDetail } from "@sarkari/shared";
import type { Dictionary } from "@/i18n/get-dictionary";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface JobAgeLimitProps {
  job: JobDetail;
  dict: Dictionary;
}

export function JobAgeLimit({ job, dict }: JobAgeLimitProps) {
  const hasAny =
    job.minimumAge !== null ||
    job.maximumAge !== null ||
    Boolean(job.ageCalculationDate) ||
    Boolean(job.ageRelaxation) ||
    Boolean(job.ageRelaxationNotes && job.ageRelaxationNotes.length > 0);

  if (!hasAny) {
    return null;
  }

  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex items-center gap-2">
          <UserCheck className="h-5 w-5 text-primary" aria-hidden="true" />
          <CardTitle>{dict.jobsModule.detail.ageLimitTitle}</CardTitle>
        </div>
      </CardHeader>
      <CardContent className="space-y-3 text-sm">
        <dl className="divide-y">
          {job.minimumAge !== null ? (
            <div className="flex justify-between gap-2 py-2">
              <dt className="font-medium text-muted-foreground">
                {dict.jobsModule.detail.minimumAge}
              </dt>
              <dd className="font-semibold">
                {job.minimumAge} {dict.jobsModule.detail.yearsUnit}
              </dd>
            </div>
          ) : null}
          {job.maximumAge !== null ? (
            <div className="flex justify-between gap-2 py-2">
              <dt className="font-medium text-muted-foreground">
                {dict.jobsModule.detail.maximumAge}
              </dt>
              <dd className="font-semibold">
                {job.maximumAge} {dict.jobsModule.detail.yearsUnit}
              </dd>
            </div>
          ) : null}
          {job.ageCalculationDate ? (
            <div className="flex justify-between gap-2 py-2">
              <dt className="font-medium text-muted-foreground">
                {dict.jobsModule.detail.ageCalculationDate}
              </dt>
              <dd className="font-semibold">{job.ageCalculationDate}</dd>
            </div>
          ) : null}
        </dl>

        {job.ageRelaxation ? (
          <p className="text-muted-foreground">
            <strong className="text-foreground">{dict.jobsModule.detail.ageRelaxation}: </strong>
            {job.ageRelaxation}
          </p>
        ) : null}

        {job.ageRelaxationNotes && job.ageRelaxationNotes.length > 0 ? (
          <ul className="list-disc space-y-1 pl-5 text-muted-foreground">
            {job.ageRelaxationNotes.map((note) => (
              <li key={note}>{note}</li>
            ))}
          </ul>
        ) : null}
      </CardContent>
    </Card>
  );
}
