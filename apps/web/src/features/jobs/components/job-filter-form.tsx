"use client";

import * as React from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import type { Dictionary } from "@/i18n/get-dictionary";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";

export interface JobFilterValues {
  category: string;
  qualification: string;
  state: string;
  department: string;
  employment_type: string;
  status: string;
}

interface JobFilterFormProps {
  initialValues: JobFilterValues;
  dict: Dictionary;
  onApplied?: () => void;
}

export function JobFilterForm({ initialValues, dict, onApplied }: JobFilterFormProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const baseId = React.useId();

  const [values, setValues] = React.useState<JobFilterValues>(initialValues);

  React.useEffect(() => {
    setValues(initialValues);
  }, [initialValues]);

  const categoryOptions = [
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

  const employmentTypeOptions = [
    { value: "", label: dict.jobsModule.allOption },
    { value: "PERMANENT", label: dict.jobsModule.employmentTypes.PERMANENT },
    { value: "CONTRACT", label: dict.jobsModule.employmentTypes.CONTRACT },
    { value: "APPRENTICE", label: dict.jobsModule.employmentTypes.APPRENTICE },
    { value: "DEPUTATION", label: dict.jobsModule.employmentTypes.DEPUTATION },
    { value: "OTHER", label: dict.jobsModule.employmentTypes.OTHER },
  ];

  const statusOptions = [
    { value: "", label: dict.jobsModule.allOption },
    { value: "APPLICATION_OPEN", label: dict.jobsModule.statuses.APPLICATION_OPEN },
    { value: "UPCOMING", label: dict.jobsModule.statuses.UPCOMING },
    { value: "EXAM_SCHEDULED", label: dict.jobsModule.statuses.EXAM_SCHEDULED },
    { value: "RESULT_DECLARED", label: dict.jobsModule.statuses.RESULT_DECLARED },
    { value: "APPLICATION_CLOSED", label: dict.jobsModule.statuses.APPLICATION_CLOSED },
    { value: "ARCHIVED", label: dict.jobsModule.statuses.ARCHIVED },
  ];

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const params = new URLSearchParams(searchParams.toString());

    (Object.keys(values) as (keyof JobFilterValues)[]).forEach((key) => {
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
    const empty: JobFilterValues = {
      category: "",
      qualification: "",
      state: "",
      department: "",
      employment_type: "",
      status: "",
    };
    setValues(empty);
    const params = new URLSearchParams(searchParams.toString());
    (Object.keys(empty) as (keyof JobFilterValues)[]).forEach((key) => params.delete(key));
    params.delete("page");
    const qs = params.toString();
    router.push(qs ? `${pathname}?${qs}` : pathname);
    onApplied?.();
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-1.5">
        <label htmlFor={`${baseId}-category`} className="text-xs font-semibold text-foreground">
          {dict.jobsModule.filterLabels.category}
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
          {dict.jobsModule.filterLabels.status}
        </label>
        <Select
          id={`${baseId}-status`}
          value={values.status}
          onChange={(e) => setValues((prev) => ({ ...prev, status: e.target.value }))}
          options={statusOptions}
        />
      </div>

      <div className="space-y-1.5">
        <label htmlFor={`${baseId}-employment`} className="text-xs font-semibold text-foreground">
          {dict.jobsModule.filterLabels.employmentType}
        </label>
        <Select
          id={`${baseId}-employment`}
          value={values.employment_type}
          onChange={(e) => setValues((prev) => ({ ...prev, employment_type: e.target.value }))}
          options={employmentTypeOptions}
        />
      </div>

      <div className="space-y-1.5">
        <label htmlFor={`${baseId}-qualification`} className="text-xs font-semibold text-foreground">
          {dict.jobsModule.filterLabels.qualification}
        </label>
        <Input
          id={`${baseId}-qualification`}
          value={values.qualification}
          onChange={(e) => setValues((prev) => ({ ...prev, qualification: e.target.value }))}
          placeholder="10th / 12th / Graduate..."
        />
      </div>

      <div className="space-y-1.5">
        <label htmlFor={`${baseId}-state`} className="text-xs font-semibold text-foreground">
          {dict.jobsModule.filterLabels.state}
        </label>
        <Input
          id={`${baseId}-state`}
          value={values.state}
          onChange={(e) => setValues((prev) => ({ ...prev, state: e.target.value }))}
          placeholder="All India / UP / Bihar..."
        />
      </div>

      <div className="space-y-1.5">
        <label htmlFor={`${baseId}-department`} className="text-xs font-semibold text-foreground">
          {dict.jobsModule.filterLabels.department}
        </label>
        <Input
          id={`${baseId}-department`}
          value={values.department}
          onChange={(e) => setValues((prev) => ({ ...prev, department: e.target.value }))}
          placeholder="SSC / RRB / UPSC..."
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
