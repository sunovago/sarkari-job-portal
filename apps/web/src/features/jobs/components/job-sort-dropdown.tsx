"use client";

import * as React from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import type { JobSortBy } from "@sarkari/shared";
import type { Dictionary } from "@/i18n/get-dictionary";
import { Select } from "@/components/ui/select";

interface JobSortDropdownProps {
  currentSort: JobSortBy;
  dict: Dictionary;
}

export function JobSortDropdown({ currentSort, dict }: JobSortDropdownProps) {
  const selectId = React.useId();
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const options = [
    { value: "last_updated", label: dict.jobsModule.sortOptions.last_updated },
    { value: "application_end_date", label: dict.jobsModule.sortOptions.application_end_date },
    { value: "application_start_date", label: dict.jobsModule.sortOptions.application_start_date },
    { value: "title", label: dict.jobsModule.sortOptions.title },
  ];

  function handleChange(event: React.ChangeEvent<HTMLSelectElement>) {
    const params = new URLSearchParams(searchParams.toString());
    params.set("sort_by", event.target.value);
    params.delete("page");
    router.push(`${pathname}?${params.toString()}`);
  }

  return (
    <div className="flex items-center gap-2">
      <label htmlFor={selectId} className="shrink-0 text-xs font-medium text-muted-foreground sm:text-sm">
        {dict.jobsModule.sortLabel}:
      </label>
      <Select
        id={selectId}
        value={currentSort}
        onChange={handleChange}
        options={options}
        className="w-48 sm:w-56"
      />
    </div>
  );
}
