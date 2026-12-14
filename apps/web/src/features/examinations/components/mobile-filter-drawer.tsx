"use client";

import * as React from "react";
import { SlidersHorizontal, X } from "lucide-react";
import type { Dictionary } from "@/i18n/get-dictionary";
import { Button } from "@/components/ui/button";
import type { SelectOption } from "@/components/ui/select";
import {
  ExaminationFilterForm,
  type ExamFilterValues,
} from "@/features/examinations/components/examination-filter-form";

interface MobileFilterDrawerProps {
  initialValues: ExamFilterValues;
  statusOptions: SelectOption[];
  typeOptions?: SelectOption[];
  dict: Dictionary;
}

export function MobileFilterDrawer({
  initialValues,
  statusOptions,
  typeOptions,
  dict,
}: MobileFilterDrawerProps) {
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
          aria-label={dict.jobsModule.filtersTitle}
          className="fixed inset-0 z-50 flex justify-end bg-background/80 backdrop-blur-sm"
        >
          <div className="h-full w-full max-w-sm overflow-y-auto border-l bg-background p-5 shadow-xl">
            <div className="mb-4 flex items-center justify-between border-b pb-3">
              <h2 className="text-base font-bold">{dict.jobsModule.filtersTitle}</h2>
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
            <ExaminationFilterForm
              initialValues={initialValues}
              statusOptions={statusOptions}
              typeOptions={typeOptions}
              dict={dict}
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
