import { Archive, CheckCircle2, Clock, Download, FileCheck2 } from "lucide-react";
import type { AdmitCardStatus } from "@sarkari/shared";
import type { Dictionary } from "@/i18n/get-dictionary";
import { Badge } from "@/components/ui/badge";

interface AdmitCardStatusBadgeProps {
  status: AdmitCardStatus;
  dict: Dictionary;
}

const ADMIT_CARD_STATUS_CONFIG: Record<
  AdmitCardStatus,
  { variant: "success" | "info" | "warning" | "secondary"; icon: typeof FileCheck2 }
> = {
  UPCOMING: { variant: "info", icon: Clock },
  RELEASED: { variant: "success", icon: FileCheck2 },
  DOWNLOAD_AVAILABLE: { variant: "success", icon: Download },
  EXAM_COMPLETED: { variant: "secondary", icon: CheckCircle2 },
  ARCHIVED: { variant: "secondary", icon: Archive },
};

export function AdmitCardStatusBadge({ status, dict }: AdmitCardStatusBadgeProps) {
  const { variant, icon: Icon } = ADMIT_CARD_STATUS_CONFIG[status];
  return (
    <Badge variant={variant} className="gap-1">
      <Icon className="h-3 w-3 shrink-0" aria-hidden="true" />
      <span>{dict.admitCardsModule.statuses[status]}</span>
    </Badge>
  );
}
