import Link from "next/link";
import { ArrowRight, Building2, Calendar, Users } from "lucide-react";
import type { JobSummary } from "@sarkari/shared";
import type { Dictionary } from "@/i18n/get-dictionary";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";

interface JobCardProps {
  job: JobSummary;
  dict: Dictionary;
}

const STATUS_VARIANTS = {
  active: "success",
  upcoming: "info",
  closing_soon: "warning",
  closed: "secondary",
} as const;

export function JobCard({ job, dict }: JobCardProps) {
  return (
    <Card className="flex h-full flex-col justify-between transition-colors hover:border-primary/50">
      <CardHeader className="space-y-2">
        <div className="flex items-start justify-between gap-2">
          <Badge variant={STATUS_VARIANTS[job.status]}>{dict.jobs.status[job.status]}</Badge>
          <span className="text-xs text-muted-foreground">
            {dict.jobs.publishedLabel}: {job.publishedAt}
          </span>
        </div>
        <CardTitle>{job.title}</CardTitle>
        <p className="flex items-center gap-1.5 text-sm text-muted-foreground">
          <Building2 className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{job.department}</span>
        </p>
      </CardHeader>

      <CardContent className="space-y-2 text-xs text-muted-foreground sm:text-sm">
        {job.vacancyCount !== null ? (
          <p className="flex items-center gap-1.5">
            <Users className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>
              {dict.jobs.vacanciesLabel}:{" "}
              <strong className="text-foreground">{job.vacancyCount}</strong>
            </span>
          </p>
        ) : null}
        {job.applicationStartDate ? (
          <p className="flex items-center gap-1.5">
            <Calendar className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>
              {dict.jobs.startDateLabel}: {job.applicationStartDate}
            </span>
          </p>
        ) : null}
        {job.lastDate ? (
          <p className="flex items-center gap-1.5">
            <Calendar className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>
              {dict.jobs.lastDateLabel}:{" "}
              <strong className="text-foreground">{job.lastDate}</strong>
            </span>
          </p>
        ) : null}
      </CardContent>

      <CardFooter>
        <Link
          href={job.href}
          className="inline-flex items-center gap-1 text-sm font-semibold text-primary hover:underline"
        >
          <span>{dict.common.viewDetails}</span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </CardFooter>
    </Card>
  );
}
