import { Archive, CheckCircle2, Clock, FileCheck, MessageSquareWarning } from "lucide-react";
import type { AnswerKeyStatus } from "@sarkari/shared";
import type { Dictionary } from "@/i18n/get-dictionary";
import { Badge } from "@/components/ui/badge";

interface AnswerKeyStatusBadgeProps {
  status: AnswerKeyStatus;
  dict: Dictionary;
}

const ANSWER_KEY_STATUS_CONFIG: Record<
  AnswerKeyStatus,
  { variant: "success" | "info" | "warning" | "secondary"; icon: typeof FileCheck }
> = {
  UPCOMING: { variant: "info", icon: Clock },
  PROVISIONAL_RELEASED: { variant: "info", icon: FileCheck },
  OBJECTION_WINDOW_OPEN: { variant: "warning", icon: MessageSquareWarning },
  FINAL_RELEASED: { variant: "success", icon: CheckCircle2 },
  ARCHIVED: { variant: "secondary", icon: Archive },
};

export function AnswerKeyStatusBadge({ status, dict }: AnswerKeyStatusBadgeProps) {
  const { variant, icon: Icon } = ANSWER_KEY_STATUS_CONFIG[status];
  return (
    <Badge variant={variant} className="gap-1">
      <Icon className="h-3 w-3 shrink-0" aria-hidden="true" />
      <span>{dict.answerKeysModule.statuses[status]}</span>
    </Badge>
  );
}
