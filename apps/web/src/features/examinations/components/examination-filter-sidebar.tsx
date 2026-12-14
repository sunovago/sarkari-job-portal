import type { Dictionary } from "@/i18n/get-dictionary";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { SelectOption } from "@/components/ui/select";
import {
  ExaminationFilterForm,
  type ExamFilterValues,
} from "@/features/examinations/components/examination-filter-form";

interface ExaminationFilterSidebarProps {
  initialValues: ExamFilterValues;
  statusOptions: SelectOption[];
  typeOptions?: SelectOption[];
  dict: Dictionary;
}

export function ExaminationFilterSidebar({
  initialValues,
  statusOptions,
  typeOptions,
  dict,
}: ExaminationFilterSidebarProps) {
  return (
    <aside aria-label={dict.jobsModule.filtersTitle} className="hidden lg:block">
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base">{dict.jobsModule.filtersTitle}</CardTitle>
        </CardHeader>
        <CardContent>
          <ExaminationFilterForm
            initialValues={initialValues}
            statusOptions={statusOptions}
            typeOptions={typeOptions}
            dict={dict}
          />
        </CardContent>
      </Card>
    </aside>
  );
}
