"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { SlidersHorizontal, X } from "lucide-react";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/get-dictionary";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import {
  getSupportedFiltersForType,
  type FilterFieldKey,
} from "@/features/search/config/filter-config";
import {
  buildSearchUrl,
  EMPTY_FILTERS,
  type ParsedSearchState,
  type SearchFilterState,
} from "@/features/search/lib/search-params";

interface SearchFilterPanelProps {
  locale: Locale;
  dict: Dictionary;
  state: ParsedSearchState;
}

function DynamicFilterForm({
  locale,
  dict,
  state,
  onApplied,
}: SearchFilterPanelProps & { onApplied?: () => void }) {
  const router = useRouter();
  const baseId = React.useId();
  const supportedFields = getSupportedFiltersForType(state.type);

  const [values, setValues] = React.useState<SearchFilterState>({
    qualification: state.qualification,
    state: state.state,
    department: state.department,
    organization: state.organization,
    examination_category: state.examination_category,
    employment_type: state.employment_type,
    year: state.year,
    status: state.status,
  });

  React.useEffect(() => {
    setValues({
      qualification: state.qualification,
      state: state.state,
      department: state.department,
      organization: state.organization,
      examination_category: state.examination_category,
      employment_type: state.employment_type,
      year: state.year,
      status: state.status,
    });
  }, [
    state.qualification,
    state.state,
    state.department,
    state.organization,
    state.examination_category,
    state.employment_type,
    state.year,
    state.status,
  ]);

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    router.push(buildSearchUrl(locale, state, values, { resetPage: true }));
    onApplied?.();
  }

  function handleClear() {
    setValues(EMPTY_FILTERS);
    router.push(buildSearchUrl(locale, state, EMPTY_FILTERS, { resetPage: true }));
    onApplied?.();
  }

  const fieldLabels: Record<FilterFieldKey, string> = {
    qualification: dict.jobsModule.filterLabels.qualification,
    state: dict.jobsModule.filterLabels.state,
    department: dict.jobsModule.filterLabels.department,
    organization: dict.examCommon.filterLabels.organization,
    examination_category: dict.examCommon.filterLabels.category,
    employment_type: dict.jobsModule.filterLabels.employmentType,
    year: dict.examCommon.filterLabels.year,
    status: dict.examCommon.filterLabels.status,
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {supportedFields.map((key) => {
        const id = `${baseId}-${key}`;
        if (key === "examination_category") {
          return (
            <div key={key} className="space-y-1.5">
              <label htmlFor={id} className="text-xs font-semibold">
                {fieldLabels[key]}
              </label>
              <Select
                id={id}
                value={values.examination_category}
                onChange={(e) =>
                  setValues((prev) => ({ ...prev, examination_category: e.target.value }))
                }
                options={[
                  { value: "", label: dict.jobsModule.allOption },
                  { value: "SSC", label: dict.jobsModule.categories.SSC },
                  { value: "RAILWAY", label: dict.jobsModule.categories.RAILWAY },
                  { value: "BANKING", label: dict.jobsModule.categories.BANKING },
                  { value: "UPSC", label: dict.jobsModule.categories.UPSC },
                  { value: "STATE_GOVT", label: dict.jobsModule.categories.STATE_GOVT },
                  { value: "POLICE", label: dict.jobsModule.categories.POLICE },
                  { value: "TEACHING", label: dict.jobsModule.categories.TEACHING },
                  { value: "DEFENCE", label: dict.jobsModule.categories.DEFENCE },
                ]}
              />
            </div>
          );
        }

        if (key === "employment_type") {
          return (
            <div key={key} className="space-y-1.5">
              <label htmlFor={id} className="text-xs font-semibold">
                {fieldLabels[key]}
              </label>
              <Select
                id={id}
                value={values.employment_type}
                onChange={(e) =>
                  setValues((prev) => ({ ...prev, employment_type: e.target.value }))
                }
                options={[
                  { value: "", label: dict.jobsModule.allOption },
                  { value: "PERMANENT", label: dict.jobsModule.employmentTypes.PERMANENT },
                  { value: "CONTRACT", label: dict.jobsModule.employmentTypes.CONTRACT },
                  { value: "APPRENTICE", label: dict.jobsModule.employmentTypes.APPRENTICE },
                  { value: "DEPUTATION", label: dict.jobsModule.employmentTypes.DEPUTATION },
                ]}
              />
            </div>
          );
        }

        return (
          <div key={key} className="space-y-1.5">
            <label htmlFor={id} className="text-xs font-semibold">
              {fieldLabels[key]}
            </label>
            <Input
              id={id}
              value={values[key]}
              onChange={(e) => setValues((prev) => ({ ...prev, [key]: e.target.value }))}
              inputMode={key === "year" ? "numeric" : undefined}
              placeholder={key === "year" ? "2026" : fieldLabels[key]}
            />
          </div>
        );
      })}

      <div className="flex gap-2 pt-2">
        <Button type="submit" className="flex-1">
          {dict.jobsModule.applyFilters}
        </Button>
        <Button type="button" variant="outline" onClick={handleClear}>
          {dict.searchModule.clearButton}
        </Button>
      </div>
    </form>
  );
}

export function SearchFilterSidebar({ locale, dict, state }: SearchFilterPanelProps) {
  return (
    <aside aria-label={dict.searchModule.filtersTitle} className="hidden lg:block">
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base">{dict.searchModule.filtersTitle}</CardTitle>
        </CardHeader>
        <CardContent>
          <DynamicFilterForm locale={locale} dict={dict} state={state} />
        </CardContent>
      </Card>
    </aside>
  );
}

export function MobileSearchFilterDrawer({ locale, dict, state }: SearchFilterPanelProps) {
  const [open, setOpen] = React.useState(false);
  const dialogId = React.useId();
  const triggerRef = React.useRef<HTMLButtonElement>(null);

  React.useEffect(() => {
    if (!open) return;
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false);
        triggerRef.current?.focus();
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open]);

  return (
    <div className="lg:hidden">
      <Button
        ref={triggerRef}
        variant="outline"
        size="sm"
        aria-expanded={open}
        aria-controls={dialogId}
        onClick={() => setOpen(true)}
        className="gap-1.5"
      >
        <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
        <span>{dict.jobsModule.openFilters}</span>
      </Button>

      {open ? (
        <div
          id={dialogId}
          role="dialog"
          aria-modal="true"
          aria-label={dict.searchModule.filtersTitle}
          className="fixed inset-0 z-50 flex justify-end bg-background/80 backdrop-blur-sm"
        >
          <div className="h-full w-full max-w-sm overflow-y-auto border-l bg-background p-5 shadow-xl">
            <div className="mb-4 flex items-center justify-between border-b pb-3">
              <h2 className="text-base font-bold">{dict.searchModule.filtersTitle}</h2>
              <Button
                variant="ghost"
                size="icon"
                aria-label={dict.jobsModule.closeFilters}
                onClick={() => {
                  setOpen(false);
                  triggerRef.current?.focus();
                }}
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </Button>
            </div>
            <DynamicFilterForm
              locale={locale}
              dict={dict}
              state={state}
              onApplied={() => {
                setOpen(false);
                triggerRef.current?.focus();
              }}
            />
          </div>
        </div>
      ) : null}
    </div>
  );
}
