import { BarChart3 } from "lucide-react";
import type { ResultDetail } from "@sarkari/shared";
import type { Dictionary } from "@/i18n/get-dictionary";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface ResultCutoffTableProps {
  result: ResultDetail;
  dict: Dictionary;
}

export function ResultCutoffTable({ result, dict }: ResultCutoffTableProps) {
  const rows = result.categoryWiseCutoff ?? [];
  if (rows.length === 0) {
    return null;
  }

  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex items-center gap-2">
          <BarChart3 className="h-5 w-5 text-primary" aria-hidden="true" />
          <CardTitle>{dict.resultsModule.detail.cutoffTitle}</CardTitle>
        </div>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-xs sm:text-sm">
            <caption className="sr-only">{dict.resultsModule.detail.cutoffTitle}</caption>
            <thead>
              <tr className="border-b bg-muted/50">
                <th scope="col" className="px-3 py-2 font-semibold">
                  {dict.resultsModule.detail.cutoffCategory}
                </th>
                <th scope="col" className="px-3 py-2 font-semibold">
                  {dict.resultsModule.detail.cutoffMarks}
                </th>
                <th scope="col" className="px-3 py-2 font-semibold">
                  {dict.resultsModule.detail.cutoffStage}
                </th>
                <th scope="col" className="px-3 py-2 font-semibold">
                  {dict.resultsModule.detail.cutoffNotes}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {rows.map((row, idx) => (
                <tr key={`${row.category}-${idx}`}>
                  <th scope="row" className="px-3 py-2 font-medium">
                    {row.category}
                  </th>
                  <td className="px-3 py-2 font-semibold">{row.cutoffMarks}</td>
                  <td className="px-3 py-2">{row.stage ?? "—"}</td>
                  <td className="px-3 py-2 text-muted-foreground">{row.notes ?? "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>
  );
}
