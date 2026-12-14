import type { JobListingItem } from "@sarkari/shared";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/get-dictionary";
import { JobCard } from "@/features/jobs/components/job-card";

interface RelatedJobsProps {
  items: JobListingItem[];
  locale: Locale;
  dict: Dictionary;
}

export function RelatedJobs({ items, locale, dict }: RelatedJobsProps) {
  if (items.length === 0) {
    return null;
  }

  return (
    <section aria-labelledby="related-jobs-heading" className="space-y-4">
      <h2 id="related-jobs-heading" className="text-xl font-bold tracking-tight">
        {dict.jobsModule.detail.relatedJobsTitle}
      </h2>
      <div className="grid gap-4 sm:grid-cols-2">
        {items.map((job) => (
          <JobCard key={job.id} job={job} locale={locale} dict={dict} />
        ))}
      </div>
    </section>
  );
}
