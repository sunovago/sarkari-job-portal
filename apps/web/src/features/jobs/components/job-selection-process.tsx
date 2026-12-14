import { ListOrdered } from "lucide-react";
import type { JobDetail } from "@sarkari/shared";
import type { Dictionary } from "@/i18n/get-dictionary";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface JobSelectionProcessProps {
  job: JobDetail;
  dict: Dictionary;
}

export function JobSelectionProcess({ job, dict }: JobSelectionProcessProps) {
  const stages = [...(job.selectionProcess ?? [])].sort((a, b) => a.order - b.order);
  if (stages.length === 0) {
    return null;
  }

  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex items-center gap-2">
          <ListOrdered className="h-5 w-5 text-primary" aria-hidden="true" />
          <CardTitle>{dict.jobsModule.detail.selectionProcessTitle}</CardTitle>
        </div>
      </CardHeader>
      <CardContent>
        <ol className="space-y-3 text-sm">
          {stages.map((stage, idx) => (
            <li key={`${stage.order}-${stage.name}`} className="flex gap-3">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-bold text-primary">
                {idx + 1}
              </span>
              <div className="space-y-0.5">
                <p className="font-semibold text-foreground">{stage.name}</p>
                {stage.description ? (
                  <p className="text-muted-foreground">{stage.description}</p>
                ) : null}
              </div>
            </li>
          ))}
        </ol>
      </CardContent>
    </Card>
  );
}
