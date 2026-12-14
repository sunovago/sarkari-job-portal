import { ClipboardList } from "lucide-react";
import type { JobDetail } from "@sarkari/shared";
import type { Dictionary } from "@/i18n/get-dictionary";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface JobExamPatternProps {
  job: JobDetail;
  dict: Dictionary;
}

export function JobExamPattern({ job, dict }: JobExamPatternProps) {
  const rows = job.examPattern ?? [];
  if (rows.length === 0) {
    return null;
  }

  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex items-center gap-2">
          <ClipboardList className="h-5 w-5 text-primary" aria-hidden="true" />
          <CardTitle>{dict.jobsModule.detail.examPatternTitle}</CardTitle>
        </div>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-xs sm:text-sm">
            <caption className="sr-only">{dict.jobsModule.detail.examPatternTitle}</caption>
            <thead>
              <tr className="border-b bg-muted/50">
                <th scope="col" className="px-3 py-2 font-semibold">
                  {dict.jobsModule.detail.examPatternColumns.stage}
                </th>
                <th scope="col" className="px-3 py-2 font-semibold">
                  {dict.jobsModule.detail.examPatternColumns.subject}
                </th>
                <th scope="col" className="px-3 py-2 font-semibold">
                  {dict.jobsModule.detail.examPatternColumns.questions}
                </th>
                <th scope="col" className="px-3 py-2 font-semibold">
                  {dict.jobsModule.detail.examPatternColumns.maxMarks}
                </th>
                <th scope="col" className="px-3 py-2 font-semibold">
                  {dict.jobsModule.detail.examPatternColumns.duration}
                </th>
                <th scope="col" className="px-3 py-2 font-semibold">
                  {dict.jobsModule.detail.examPatternColumns.negativeMarking}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {rows.map((row, idx) => (
                <tr key={`${row.stage}-${row.subject}-${idx}`}>
                  <td className="px-3 py-2 font-medium">{row.stage}</td>
                  <td className="px-3 py-2">
                    <div>{row.subject}</div>
                    {row.notes ? (
                      <div className="text-xs text-muted-foreground">{row.notes}</div>
                    ) : null}
                  </td>
                  <td className="px-3 py-2">{row.questions ?? "—"}</td>
                  <td className="px-3 py-2">{row.maxMarks ?? "—"}</td>
                  <td className="px-3 py-2">{row.duration ?? "—"}</td>
                  <td className="px-3 py-2">{row.negativeMarking ?? "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>
  );
}
