import type { JobSortBy, PaginatedJobsResponse } from "@sarkari/shared";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/get-dictionary";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import type { JobFilterValues } from "@/features/jobs/components/job-filter-form";
import { JobFilterSidebar } from "@/features/jobs/components/job-filter-sidebar";
import { JobList } from "@/features/jobs/components/job-list";
import { JobPagination } from "@/features/jobs/components/job-pagination";
import { JobSearchBar } from "@/features/jobs/components/job-search-bar";
import { JobSortDropdown } from "@/features/jobs/components/job-sort-dropdown";
import { MobileJobFilterDrawer } from "@/features/jobs/components/mobile-job-filter-drawer";

interface JobsListingViewProps {
  locale: Locale;
  dict: Dictionary;
  pageTitle: string;
  pageDescription: string;
  basePath: string;
  searchQuery: string;
  sortBy: JobSortBy;
  filterValues: JobFilterValues;
  fetchStatus: "ok" | "unavailable" | "error";
  data: PaginatedJobsResponse;
}

export function JobsListingView({
  locale,
  dict,
  pageTitle,
  pageDescription,
  basePath,
  searchQuery,
  sortBy,
  filterValues,
  fetchStatus,
  data,
}: JobsListingViewProps) {
  return (
    <div className="container space-y-6 py-8 sm:py-10">
      <div className="space-y-3 border-b pb-5">
        <Breadcrumb
          ariaLabel={dict.common.breadcrumbLabel}
          items={[
            { label: dict.common.home, href: `/${locale}` },
            { label: pageTitle },
          ]}
        />
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div className="space-y-1.5">
            <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
              {pageTitle}
            </h1>
            <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">
              {pageDescription}
            </p>
          </div>
          {fetchStatus === "ok" ? (
            <p className="text-sm font-medium text-muted-foreground">
              {dict.jobsModule.totalResultsLabel}:{" "}
              <strong className="text-foreground">{data.total}</strong>
            </p>
          ) : null}
        </div>
      </div>

      <JobSearchBar
        initialValue={searchQuery}
        label={dict.jobsModule.searchLabel}
        placeholder={dict.jobsModule.searchPlaceholder}
        submitLabel={dict.jobsModule.searchButton}
        clearLabel={dict.jobsModule.clearSearch}
      />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <MobileJobFilterDrawer initialValues={filterValues} dict={dict} />
        <JobSortDropdown currentSort={sortBy} dict={dict} />
      </div>

      <div className="grid gap-6 lg:grid-cols-[280px_minmax(0,1fr)] lg:items-start">
        <JobFilterSidebar initialValues={filterValues} dict={dict} />

        <div className="min-w-0 space-y-6">
          <JobList
            items={data.items}
            status={fetchStatus}
            locale={locale}
            dict={dict}
            retryHref={basePath}
          />

          <JobPagination
            currentPage={data.page}
            totalPages={data.totalPages}
            dict={dict}
          />
        </div>
      </div>
    </div>
  );
}
