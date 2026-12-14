import { Info } from "lucide-react";
import { Badge } from "@/components/ui/badge";

interface AnnouncementBarProps {
  badge: string;
  text: string;
}

export function AnnouncementBar({ badge, text }: AnnouncementBarProps) {
  return (
    <div className="border-b bg-primary/5 py-2 text-xs text-foreground sm:text-sm">
      <div className="container flex items-center gap-2.5">
        <Badge variant="default" className="shrink-0 gap-1">
          <Info className="h-3 w-3" aria-hidden="true" />
          <span>{badge}</span>
        </Badge>
        <p className="min-w-0 leading-snug text-muted-foreground">{text}</p>
      </div>
    </div>
  );
}
