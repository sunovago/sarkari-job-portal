"use client";

import * as React from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import type { Dictionary } from "@/i18n/get-dictionary";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, type SelectOption } from "@/components/ui/select";

export interface ExamFilterValues {
  category: string;
  organization: string;
  year: string;
  status: string;
  type: string;
}

interface ExaminationFilterFormProps {
  initialValues: ExamFilterValues;
  statusOptions: SelectOption[];
  typeOptions?: SelectOption[];
  dict: Dictionary;
  onApplied?: () => void;
}

export function ExaminationFilterForm({
  initialValues,
  statusOptions,
  typeOptions,
  dict,
  onApplied,
}: ExaminationFilterFormProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const baseId = React.useId();

  const [values, setValues] = React.useState<ExamFilterValues>(initialValues);

  React.useEffect(() => {
    setValues(initialValues);
  }, [initialValues]);

  const categoryOptions: SelectOption[] = [
    { value: "", label: dict.jobsModule.allOption },
    { value: "SSC", label: dict.jobsModule.categories.SSC },
    { value: "RAILWAY", label: dict.jobsModule.categories.RAILWAY },
    { value: "BANKING", label: dict.jobsModule.categories.BANKING },
    { value: "UPSC", label: dict.jobsModule.categories.UPSC },
    { value: "STATE_GOVT", label: dict.jobsModule.categories.STATE_GOVT },
    { value: "POLICE", label: dict.jobsModule.categories.POLICE },
    { value: "TEACHING", label: dict.jobsModule.categories.TEACHING },
    { value: "DEFENCE", label: dict.jobsModule.categories.DEFENCE },
    { value: "OTHER", label: dict.jobsModule.categories.OTHER },
  ];

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const params = new URLSearchParams(searchParams.toString());

    (Object.keys(values) as (keyof ExamFilterValues)[]).forEach((key) => {
      const val = values[key].trim();
      if (val) {
        params.set(key, val);
      } else {
        params.delete(key);
      }
    });
    params.delete("page");

    const qs = params.toString();
    router.push(qs ? `${pathname}?${qs}` : pathname);
    onApplied?.();
  }

  function handleReset() {
    const empty: ExamFilterValues = {
      category: "",
      organization: "",
      year: "",
      status: "",
      type: "",
    };
    setValues(empty);
    const params = new URLSearchParams(searchParams.toString());
    (Object.keys(empty) as (keyof ExamFilterValues)[]).forEach((key) => params.delete(key));
    params.delete("page");
    const qs = params.toString();
    router.push(qs ? `${pathname}?${qs}` : pathname);
    onApplied?.();
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-1.5">
        <label htmlFor={`${baseId}-category`} className="text-xs font-semibold text-foreground">
          {dict.examCommon.filterLabels.category}
        </label>
        <Select
          id={`${baseId}-category`}
          value={values.category}
          onChange={(e) => setValues((prev) => ({ ...prev, category: e.target.value }))}
          options={categoryOptions}
        />
      </div>

      <div className="space-y-1.5">
        <label htmlFor={`${baseId}-status`} className="text-xs font-semibold text-foreground">
          {dict.examCommon.filterLabels.status}
        </label>
        <Select
          id={`${baseId}-status`}
          value={values.status}
          onChange={(e) => setValues((prev) => ({ ...prev, status: e.target.value }))}
          options={statusOptions}
        />
      </div>

      {typeOptions && typeOptions.length > 0 ? (
        <div className="space-y-1.5">
          <label htmlFor={`${baseId}-type`} className="text-xs font-semibold text-foreground">
            {dict.examCommon.filterLabels.type}
          </label>
          <Select
            id={`${baseId}-type`}
            value={values.type}
            onChange={(e) => setValues((prev) => ({ ...prev, type: e.target.value }))}
            options={typeOptions}
          />
        </div>
      ) : null}

      <div className="space-y-1.5">
        <label htmlFor={`${baseId}-org`} className="text-xs font-semibold text-foreground">
          {dict.examCommon.filterLabels.organization}
        </label>
        <Input
          id={`${baseId}-org`}
          value={values.organization}
          onChange={(e) => setValues((prev) => ({ ...prev, organization: e.target.value }))}
          placeholder="SSC / RRB / UPSC..."
        />
      </div>

      <div className="space-y-1.5">
        <label htmlFor={`${baseId}-year`} className="text-xs font-semibold text-foreground">
          {dict.examCommon.filterLabels.year}
        </label>
        <Input
          id={`${baseId}-year`}
          value={values.year}
          onChange={(e) => setValues((prev) => ({ ...prev, year: e.target.value }))}
          placeholder="2026"
          inputMode="numeric"
        />
      </div>

      <div className="flex gap-2 pt-2">
        <Button type="submit" className="flex-1">
          {dict.jobsModule.applyFilters}
        </Button>
        <Button type="button" variant="outline" onClick={handleReset}>
          {dict.jobsModule.clearFilters}
        </Button>
      </div>
    </form>
  );
}
