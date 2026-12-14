import { IndianRupee } from "lucide-react";
import type { JobDetail } from "@sarkari/shared";
import type { Dictionary } from "@/i18n/get-dictionary";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface JobFeeTableProps {
  job: JobDetail;
  dict: Dictionary;
}

export function JobFeeTable({ job, dict }: JobFeeTableProps) {
  const hasBreakdown = Boolean(job.feeBreakdown && job.feeBreakdown.length > 0);
  if (!hasBreakdown && !job.fee) {
    return null;
  }

  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex items-center gap-2">
          <IndianRupee className="h-5 w-5 text-primary" aria-hidden="true" />
          <CardTitle>{dict.jobsModule.detail.feeTitle}</CardTitle>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {hasBreakdown ? (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <caption className="sr-only">{dict.jobsModule.detail.feeTitle}</caption>
              <thead>
                <tr className="border-b bg-muted/50">
                  <th scope="col" className="px-3 py-2.5 font-semibold">
                    {dict.jobsModule.detail.feeCategory}
                  </th>
                  <th scope="col" className="px-3 py-2.5 font-semibold">
                    {dict.jobsModule.detail.feeAmount}
                  </th>
                  <th scope="col" className="px-3 py-2.5 font-semibold">
                    {dict.jobsModule.detail.feeNotes}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {job.feeBreakdown?.map((item) => (
                  <tr key={item.category}>
                    <td className="px-3 py-2.5 font-medium">{item.category}</td>
                    <td className="px-3 py-2.5">
                      {item.isWaived ? dict.jobsModule.detail.feeWaived : item.amount}
                    </td>
                    <td className="px-3 py-2.5 text-muted-foreground">{item.notes ?? "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="text-sm leading-relaxed text-foreground">{job.fee}</p>
        )}

        {job.feePaymentModes && job.feePaymentModes.length > 0 ? (
          <p className="text-xs text-muted-foreground sm:text-sm">
            <strong className="text-foreground">{dict.jobsModule.detail.feePaymentModes}: </strong>
            {job.feePaymentModes.join(", ")}
          </p>
        ) : null}
      </CardContent>
    </Card>
  );
}
