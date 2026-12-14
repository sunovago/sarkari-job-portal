import { Users } from "lucide-react";
import type { JobDetail } from "@sarkari/shared";
import type { Dictionary } from "@/i18n/get-dictionary";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface JobVacancyTableProps {
  job: JobDetail;
  dict: Dictionary;
}

export function JobVacancyTable({ job, dict }: JobVacancyTableProps) {
  const rows = job.vacancyDetails ?? [];
  if (rows.length === 0 && job.totalVacancies === null) {
    return null;
  }

  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Users className="h-5 w-5 text-primary" aria-hidden="true" />
            <CardTitle>{dict.jobsModule.detail.vacancyTitle}</CardTitle>
          </div>
          {job.totalVacancies !== null ? (
            <span className="text-sm font-semibold text-primary">
              {dict.jobsModule.card.vacancies}: {job.totalVacancies}
            </span>
          ) : null}
        </div>
      </CardHeader>

      {rows.length > 0 ? (
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-xs sm:text-sm">
              <caption className="sr-only">{dict.jobsModule.detail.vacancyTitle}</caption>
              <thead>
                <tr className="border-b bg-muted/50">
                  <th scope="col" className="px-3 py-2 font-semibold">
                    {dict.jobsModule.detail.vacancyColumns.label}
                  </th>
                  <th scope="col" className="px-3 py-2 font-semibold">
                    {dict.jobsModule.detail.vacancyColumns.total}
                  </th>
                  <th scope="col" className="px-3 py-2 font-semibold">
                    {dict.jobsModule.detail.vacancyColumns.general}
                  </th>
                  <th scope="col" className="px-3 py-2 font-semibold">
                    {dict.jobsModule.detail.vacancyColumns.obc}
                  </th>
                  <th scope="col" className="px-3 py-2 font-semibold">
                    {dict.jobsModule.detail.vacancyColumns.ews}
                  </th>
                  <th scope="col" className="px-3 py-2 font-semibold">
                    {dict.jobsModule.detail.vacancyColumns.sc}
                  </th>
                  <th scope="col" className="px-3 py-2 font-semibold">
                    {dict.jobsModule.detail.vacancyColumns.st}
                  </th>
                  <th scope="col" className="px-3 py-2 font-semibold">
                    {dict.jobsModule.detail.vacancyColumns.pwd}
                  </th>
                  <th scope="col" className="px-3 py-2 font-semibold">
                    {dict.jobsModule.detail.vacancyColumns.female}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {rows.map((row) => (
                  <tr key={row.label}>
                    <th scope="row" className="px-3 py-2 font-medium">
                      {row.label}
                    </th>
                    <td className="px-3 py-2 font-semibold">{row.total ?? "—"}</td>
                    <td className="px-3 py-2">{row.general ?? "—"}</td>
                    <td className="px-3 py-2">{row.obc ?? "—"}</td>
                    <td className="px-3 py-2">{row.ews ?? "—"}</td>
                    <td className="px-3 py-2">{row.sc ?? "—"}</td>
                    <td className="px-3 py-2">{row.st ?? "—"}</td>
                    <td className="px-3 py-2">{row.pwd ?? "—"}</td>
                    <td className="px-3 py-2">{row.female ?? "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      ) : null}
    </Card>
  );
}
