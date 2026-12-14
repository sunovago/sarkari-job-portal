import { Building2, Clock, MapPin } from "lucide-react";
import type { JobDetail, JobListingItem } from "@sarkari/shared";
import { env } from "@/config/env";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/get-dictionary";
import { Badge } from "@/components/ui/badge";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { JobAgeLimit } from "@/features/jobs/components/job-age-limit";
import { JobEligibility } from "@/features/jobs/components/job-eligibility";
import { JobExamPattern } from "@/features/jobs/components/job-exam-pattern";
import { JobFeeTable } from "@/features/jobs/components/job-fee-table";
import { JobImportantDates } from "@/features/jobs/components/job-important-dates";
import { JobImportantLinks } from "@/features/jobs/components/job-important-links";
import { JobInstructions } from "@/features/jobs/components/job-instructions";
import { JobRequiredDocuments } from "@/features/jobs/components/job-required-documents";
import { JobSelectionProcess } from "@/features/jobs/components/job-selection-process";
import { JobStatusBadge } from "@/features/jobs/components/job-status-badge";
import { JobSyllabus } from "@/features/jobs/components/job-syllabus";
import { JobVacancyTable } from "@/features/jobs/components/job-vacancy-table";
import { RelatedJobs } from "@/features/jobs/components/related-jobs";
import { ShareJob } from "@/features/jobs/components/share-job";

interface JobDetailViewProps {
  job: JobDetail;
  relatedJobs: JobListingItem[];
  locale: Locale;
  dict: Dictionary;
}

export function JobDetailView({ job, relatedJobs, locale, dict }: JobDetailViewProps) {
  const canonicalUrl = `${env.appUrl}/${locale}/jobs/${encodeURIComponent(job.slug)}`;

  return (
    <div className="container space-y-8 py-8 sm:py-10">
      <Breadcrumb
        ariaLabel={dict.common.breadcrumbLabel}
        items={[
          { label: dict.common.home, href: `/${locale}` },
          { label: dict.jobsModule.allJobsPageTitle, href: `/${locale}/jobs` },
          { label: job.title },
        ]}
      />

      <header className="space-y-4 border-b pb-6">
        <div className="flex flex-wrap items-center gap-2">
          <JobStatusBadge status={job.status} dict={dict} />
          <Badge variant="outline">{dict.jobsModule.categories[job.category]}</Badge>
          {job.employmentType ? (
            <Badge variant="secondary">
              {dict.jobsModule.employmentTypes[job.employmentType]}
            </Badge>
          ) : null}
        </div>

        <h1 className="break-words text-2xl font-bold leading-tight tracking-tight text-foreground sm:text-3xl">
          {job.title}
        </h1>

        <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-muted-foreground">
          {job.organization || job.department || job.recruitmentBoard ? (
            <p className="flex items-center gap-1.5">
              <Building2 className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>
                {[job.organization, job.department, job.recruitmentBoard]
                  .filter(Boolean)
                  .join(" • ")}
              </span>
            </p>
          ) : null}

          {job.location ? (
            <p className="flex items-center gap-1.5">
              <MapPin className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{job.location}</span>
            </p>
          ) : null}

          {job.lastUpdated ? (
            <p className="flex items-center gap-1.5">
              <Clock className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>
                {dict.jobsModule.card.lastUpdated}: {job.lastUpdated}
              </span>
            </p>
          ) : null}
        </div>
      </header>

      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_320px] lg:items-start">
        <div className="min-w-0 space-y-6">
          {job.shortDescription ? (
            <Card>
              <CardHeader className="pb-3">
                <CardTitle>{dict.jobsModule.detail.overviewTitle}</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
                  {job.shortDescription}
                </p>
              </CardContent>
            </Card>
          ) : null}

          <JobImportantDates job={job} dict={dict} />
          <JobFeeTable job={job} dict={dict} />
          <JobAgeLimit job={job} dict={dict} />
          <JobVacancyTable job={job} dict={dict} />
          <JobEligibility job={job} dict={dict} />
          <JobSelectionProcess job={job} dict={dict} />
          <JobExamPattern job={job} dict={dict} />
          <JobSyllabus job={job} dict={dict} />
          <JobRequiredDocuments job={job} dict={dict} />
          <JobInstructions job={job} dict={dict} />
          <JobImportantLinks job={job} dict={dict} />
          <RelatedJobs items={relatedJobs} locale={locale} dict={dict} />
        </div>

        <aside className="space-y-6">
          <ShareJob title={job.title} url={canonicalUrl} dict={dict} />
        </aside>
      </div>
    </div>
  );
}
