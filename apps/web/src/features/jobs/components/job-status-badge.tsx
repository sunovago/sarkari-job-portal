import { Archive, CalendarClock, CheckCircle2, Clock, FileCheck, XCircle } from "lucide-react";
import type { JobStatus } from "@sarkari/shared";
import type { Dictionary } from "@/i18n/get-dictionary";
import { Badge } from "@/components/ui/badge";

interface JobStatusBadgeProps {
  status: JobStatus;
  dict: Dictionary;
}

const STATUS_CONFIG: Record<
  JobStatus,
  { variant: "success" | "info" | "warning" | "secondary" | "destructive"; icon: typeof Clock }
> = {
  UPCOMING: { variant: "info", icon: Clock },
  APPLICATION_OPEN: { variant: "success", icon: CheckCircle2 },
  APPLICATION_CLOSED: { variant: "destructive", icon: XCircle },
  EXAM_SCHEDULED: { variant: "warning", icon: CalendarClock },
  RESULT_DECLARED: { variant: "success", icon: FileCheck },
  ARCHIVED: { variant: "secondary", icon: Archive },
};

export function JobStatusBadge({ status, dict }: JobStatusBadgeProps) {
  const { variant, icon: Icon } = STATUS_CONFIG[status];
  return (
    <Badge variant={variant} className="gap-1">
      <Icon className="h-3 w-3 shrink-0" aria-hidden="true" />
      <span>{dict.jobsModule.statuses[status]}</span>
    </Badge>
  );
}
