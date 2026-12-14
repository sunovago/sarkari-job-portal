"use client";

import * as React from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import type { Dictionary } from "@/i18n/get-dictionary";
import { Select } from "@/components/ui/select";

export type ExamSortOptionValue = "published_newest" | "published_oldest" | "title_asc";

interface ExaminationSortDropdownProps {
  currentSort: ExamSortOptionValue;
  dict: Dictionary;
}

export function ExaminationSortDropdown({ currentSort, dict }: ExaminationSortDropdownProps) {
  const selectId = React.useId();
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const options = [
    { value: "published_newest", label: dict.examCommon.sortOptions.published_newest },
    { value: "published_oldest", label: dict.examCommon.sortOptions.published_oldest },
    { value: "title_asc", label: dict.examCommon.sortOptions.title_asc },
  ];

  function handleChange(event: React.ChangeEvent<HTMLSelectElement>) {
    const params = new URLSearchParams(searchParams.toString());
    params.set("sort", event.target.value);
    params.delete("page");
    router.push(`${pathname}?${params.toString()}`);
  }

  return (
    <div className="flex items-center gap-2">
      <label
        htmlFor={selectId}
        className="shrink-0 text-xs font-medium text-muted-foreground sm:text-sm"
      >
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
