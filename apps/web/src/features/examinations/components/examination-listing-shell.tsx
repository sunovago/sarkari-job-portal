import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/get-dictionary";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import type { SelectOption } from "@/components/ui/select";
import type { ExamFilterValues } from "@/features/examinations/components/examination-filter-form";
import { ExaminationFilterSidebar } from "@/features/examinations/components/examination-filter-sidebar";
import { ExaminationPagination } from "@/features/examinations/components/examination-pagination";
import { ExaminationSearchBar } from "@/features/examinations/components/examination-search-bar";
import {
  ExaminationSortDropdown,
  type ExamSortOptionValue,
} from "@/features/examinations/components/examination-sort-dropdown";
import { MobileFilterDrawer } from "@/features/examinations/components/mobile-filter-drawer";

interface ExaminationListingShellProps {
  locale: Locale;
  dict: Dictionary;
  pageTitle: string;
  pageDescription: string;
  searchQuery: string;
  sortValue: ExamSortOptionValue;
  filterValues: ExamFilterValues;
  statusOptions: SelectOption[];
  typeOptions?: SelectOption[];
  fetchStatus: "ok" | "unavailable" | "error";
  total: number;
  currentPage: number;
  totalPages: number;
  children: React.ReactNode;
}

export function ExaminationListingShell({
  locale,
  dict,
  pageTitle,
  pageDescription,
  searchQuery,
  sortValue,
  filterValues,
  statusOptions,
  typeOptions,
  fetchStatus,
  total,
  currentPage,
  totalPages,
  children,
}: ExaminationListingShellProps) {
  return (
    <div className="container space-y-6 py-8 sm:py-10">
      <div className="space-y-3 border-b pb-5">
        <Breadcrumb
          ariaLabel={dict.common.breadcrumbLabel}
          items={[{ label: dict.common.home, href: `/${locale}` }, { label: pageTitle }]}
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
              <strong className="text-foreground">{total}</strong>
            </p>
          ) : null}
        </div>
      </div>

      <ExaminationSearchBar
        initialValue={searchQuery}
        label={dict.examCommon.searchLabel}
        placeholder={dict.examCommon.searchPlaceholder}
        submitLabel={dict.jobsModule.searchButton}
        clearLabel={dict.jobsModule.clearSearch}
      />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <MobileFilterDrawer
          initialValues={filterValues}
          statusOptions={statusOptions}
          typeOptions={typeOptions}
          dict={dict}
        />
        <ExaminationSortDropdown currentSort={sortValue} dict={dict} />
      </div>

      <div className="grid gap-6 lg:grid-cols-[280px_minmax(0,1fr)] lg:items-start">
        <ExaminationFilterSidebar
          initialValues={filterValues}
          statusOptions={statusOptions}
          typeOptions={typeOptions}
          dict={dict}
        />

        <div className="min-w-0 space-y-6">
          {children}
          <ExaminationPagination
            currentPage={currentPage}
            totalPages={totalPages}
            dict={dict}
          />
        </div>
      </div>
    </div>
  );
}
