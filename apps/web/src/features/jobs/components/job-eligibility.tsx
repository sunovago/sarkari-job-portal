import { GraduationCap } from "lucide-react";
import type { JobDetail } from "@sarkari/shared";
import type { Dictionary } from "@/i18n/get-dictionary";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface JobEligibilityProps {
  job: JobDetail;
  dict: Dictionary;
}

export function JobEligibility({ job, dict }: JobEligibilityProps) {
  const elig = job.eligibility;
  const rows = [
    {
      label: dict.jobsModule.detail.eligibilityLabels.educationalQualification,
      value: elig?.educationalQualification ?? job.qualification,
    },
    {
      label: dict.jobsModule.detail.eligibilityLabels.requiredDegree,
      value: elig?.requiredDegree,
    },
    {
      label: dict.jobsModule.detail.eligibilityLabels.subjectRequirements,
      value: elig?.subjectRequirements,
    },
    {
      label: dict.jobsModule.detail.eligibilityLabels.technicalQualification,
      value: elig?.technicalQualification,
    },
    {
      label: dict.jobsModule.detail.eligibilityLabels.experience,
      value: elig?.experience,
    },
    {
      label: dict.jobsModule.detail.eligibilityLabels.nationality,
      value: elig?.nationality,
    },
  ].filter((item): item is { label: string; value: string } => Boolean(item.value));

  const otherConditions = elig?.otherConditions ?? [];

  if (rows.length === 0 && otherConditions.length === 0) {
    return null;
  }

  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex items-center gap-2">
          <GraduationCap className="h-5 w-5 text-primary" aria-hidden="true" />
          <CardTitle>{dict.jobsModule.detail.eligibilityTitle}</CardTitle>
        </div>
      </CardHeader>
      <CardContent className="space-y-4 text-sm">
        {rows.length > 0 ? (
          <dl className="divide-y">
            {rows.map((row) => (
              <div key={row.label} className="grid gap-1 py-2.5 sm:grid-cols-[200px_1fr]">
                <dt className="font-medium text-muted-foreground">{row.label}</dt>
                <dd className="text-foreground">{row.value}</dd>
              </div>
            ))}
          </dl>
        ) : null}

        {otherConditions.length > 0 ? (
          <div className="space-y-1.5">
            <h4 className="font-semibold">
              {dict.jobsModule.detail.eligibilityLabels.otherConditions}
            </h4>
            <ul className="list-disc space-y-1 pl-5 text-muted-foreground">
              {otherConditions.map((cond) => (
                <li key={cond}>{cond}</li>
              ))}
            </ul>
          </div>
        ) : null}
      </CardContent>
    </Card>
  );
}
