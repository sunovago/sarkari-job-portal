import Link from "next/link";
import { Briefcase } from "lucide-react";
import type { JobListingItem } from "@sarkari/shared";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/get-dictionary";
import { EmptyState, ErrorState } from "@/components/shared/status-state";
import { Button } from "@/components/ui/button";
import { JobCard } from "@/features/jobs/components/job-card";

interface JobListProps {
  items: JobListingItem[];
  status: "ok" | "unavailable" | "error";
  locale: Locale;
  dict: Dictionary;
  retryHref: string;
}

export function JobList({ items, status, locale, dict, retryHref }: JobListProps) {
  if (status === "error") {
    return (
      <ErrorState
        title={dict.jobsModule.errorState.title}
        description={dict.jobsModule.errorState.description}
        action={
          <Link href={retryHref}>
            <Button variant="outline">{dict.common.retry}</Button>
          </Link>
        }
      />
    );
  }

  if (status === "unavailable") {
    return (
      <EmptyState
        title={dict.jobsModule.unavailableState.title}
        description={dict.jobsModule.unavailableState.description}
        icon={<Briefcase className="h-5 w-5" aria-hidden="true" />}
      />
    );
  }

  if (items.length === 0) {
    return (
      <EmptyState
        title={dict.jobsModule.emptyState.title}
        description={dict.jobsModule.emptyState.description}
        icon={<Briefcase className="h-5 w-5" aria-hidden="true" />}
      />
    );
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {items.map((job) => (
        <JobCard key={job.id} job={job} locale={locale} dict={dict} />
      ))}
    </div>
  );
}
