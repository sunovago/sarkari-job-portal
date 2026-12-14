import type { Dictionary } from "@/i18n/get-dictionary";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { JobFilterForm, type JobFilterValues } from "@/features/jobs/components/job-filter-form";

interface JobFilterSidebarProps {
  initialValues: JobFilterValues;
  dict: Dictionary;
}

export function JobFilterSidebar({ initialValues, dict }: JobFilterSidebarProps) {
  return (
    <aside aria-label={dict.jobsModule.filtersTitle} className="hidden lg:block">
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base">{dict.jobsModule.filtersTitle}</CardTitle>
        </CardHeader>
        <CardContent>
          <JobFilterForm initialValues={initialValues} dict={dict} />
        </CardContent>
      </Card>
    </aside>
  );
}
