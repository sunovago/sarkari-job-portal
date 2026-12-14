import { Archive, Award, Clock, RefreshCw } from "lucide-react";
import type { ResultStatus } from "@sarkari/shared";
import type { Dictionary } from "@/i18n/get-dictionary";
import { Badge } from "@/components/ui/badge";

interface ResultStatusBadgeProps {
  status: ResultStatus;
  dict: Dictionary;
}

const RESULT_STATUS_CONFIG: Record<
  ResultStatus,
  { variant: "success" | "info" | "warning" | "secondary"; icon: typeof Award }
> = {
  UPCOMING: { variant: "info", icon: Clock },
  DECLARED: { variant: "success", icon: Award },
  UPDATED: { variant: "info", icon: RefreshCw },
  REVISED: { variant: "warning", icon: RefreshCw },
  ARCHIVED: { variant: "secondary", icon: Archive },
};

export function ResultStatusBadge({ status, dict }: ResultStatusBadgeProps) {
  const { variant, icon: Icon } = RESULT_STATUS_CONFIG[status];
  return (
    <Badge variant={variant} className="gap-1">
      <Icon className="h-3 w-3 shrink-0" aria-hidden="true" />
      <span>{dict.resultsModule.statuses[status]}</span>
    </Badge>
  );
}
