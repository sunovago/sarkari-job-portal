import { Briefcase } from "lucide-react";
import type { JobSummary } from "@sarkari/shared";
import type { Dictionary } from "@/i18n/get-dictionary";
import { EmptyState } from "@/components/shared/status-state";
import { SectionHeading } from "@/components/ui/section-heading";
import { JobCard } from "@/features/home/components/job-card";

interface LatestJobsSectionProps {
  jobs: JobSummary[];
  dict: Dictionary;
}

export function LatestJobsSection({ jobs, dict }: LatestJobsSectionProps) {
  return (
    <section id="latest-jobs" aria-labelledby="latest-jobs-heading" className="space-y-4 scroll-mt-20">
      <SectionHeading
        id="latest-jobs-heading"
        title={dict.jobs.sectionTitle}
        description={dict.jobs.sectionDescription}
        icon={<Briefcase className="h-5 w-5" aria-hidden="true" />}
      />

      {jobs.length === 0 ? (
        <EmptyState
          title={dict.jobs.emptyTitle}
          description={dict.jobs.emptyDescription}
          icon={<Briefcase className="h-5 w-5" aria-hidden="true" />}
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {jobs.map((job) => (
            <JobCard key={job.id} job={job} dict={dict} />
          ))}
        </div>
      )}
    </section>
  );
}
