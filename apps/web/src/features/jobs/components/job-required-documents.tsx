import { FileText } from "lucide-react";
import type { JobDetail } from "@sarkari/shared";
import type { Dictionary } from "@/i18n/get-dictionary";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface JobRequiredDocumentsProps {
  job: JobDetail;
  dict: Dictionary;
}

export function JobRequiredDocuments({ job, dict }: JobRequiredDocumentsProps) {
  const docs = job.requiredDocuments ?? [];
  if (docs.length === 0) {
    return null;
  }

  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex items-center gap-2">
          <FileText className="h-5 w-5 text-primary" aria-hidden="true" />
          <CardTitle>{dict.jobsModule.detail.requiredDocumentsTitle}</CardTitle>
        </div>
      </CardHeader>
      <CardContent>
        <ul className="list-disc space-y-1.5 pl-5 text-sm text-muted-foreground">
          {docs.map((doc) => (
            <li key={doc}>{doc}</li>
          ))}
        </ul>
      </CardContent>
    </Card>
  );
}
