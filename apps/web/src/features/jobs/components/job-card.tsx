import Link from "next/link";
import { ArrowRight, Building2, Calendar, GraduationCap, Users } from "lucide-react";
import type { JobListingItem } from "@sarkari/shared";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/get-dictionary";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { JobStatusBadge } from "@/features/jobs/components/job-status-badge";

interface JobCardProps {
  job: JobListingItem;
  locale: Locale;
  dict: Dictionary;
}

export function JobCard({ job, locale, dict }: JobCardProps) {
  const detailHref = `/${locale}/jobs/${encodeURIComponent(job.slug)}`;

  return (
    <Card className="flex h-full flex-col justify-between transition-colors hover:border-primary/60">
      <CardHeader className="space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <JobStatusBadge status={job.status} dict={dict} />
          <Badge variant="outline">{dict.jobsModule.categories[job.category]}</Badge>
        </div>

        <CardTitle className="break-words text-base leading-snug sm:text-lg">
          <Link href={detailHref} className="hover:text-primary hover:underline">
            {job.title}
          </Link>
        </CardTitle>

        {job.organization || job.department ? (
          <p className="flex items-start gap-1.5 text-xs text-muted-foreground sm:text-sm">
            <Building2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{[job.organization, job.department].filter(Boolean).join(" • ")}</span>
          </p>
        ) : null}
      </CardHeader>

      <CardContent className="space-y-2 text-xs text-muted-foreground sm:text-sm">
        {job.totalVacancies !== null ? (
          <p className="flex items-center gap-1.5">
            <Users className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>
              {dict.jobsModule.card.vacancies}:{" "}
              <strong className="text-foreground">{job.totalVacancies}</strong>
            </span>
          </p>
        ) : null}

        {job.qualification ? (
          <p className="flex items-center gap-1.5">
            <GraduationCap className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>
              {dict.jobsModule.card.qualification}: {job.qualification}
            </span>
          </p>
        ) : null}

        {job.applicationEndDate ? (
          <p className="flex items-center gap-1.5">
            <Calendar className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>
              {dict.jobsModule.card.lastDate}:{" "}
              <strong className="text-foreground">{job.applicationEndDate}</strong>
            </span>
          </p>
        ) : null}

        {job.lastUpdated ? (
          <p className="text-xs text-muted-foreground">
            {dict.jobsModule.card.lastUpdated}: {job.lastUpdated}
          </p>
        ) : null}
      </CardContent>

      <CardFooter>
        <Link
          href={detailHref}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline"
        >
          <span>{dict.jobsModule.card.viewDetails}</span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </CardFooter>
    </Card>
  );
}
