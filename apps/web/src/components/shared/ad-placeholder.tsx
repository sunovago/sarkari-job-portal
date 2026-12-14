import { cn } from "@/lib/utils";

export type AdPlacement = "header" | "content" | "sidebar" | "footer";

interface AdPlaceholderProps {
  placement: AdPlacement;
  label: string;
  className?: string;
}

const PLACEMENT_HEIGHTS: Record<AdPlacement, string> = {
  header: "min-h-[60px]",
  content: "min-h-[90px]",
  sidebar: "min-h-[240px]",
  footer: "min-h-[72px]",
};

export function AdPlaceholder({ placement, label, className }: AdPlaceholderProps) {
  return (
    <div
      data-ad-slot={placement}
      aria-label={label}
      className={cn(
        "flex w-full items-center justify-center rounded-lg border border-dashed border-border/80 bg-muted/30 px-4 py-3 text-center text-xs text-muted-foreground",
        PLACEMENT_HEIGHTS[placement],
        className
      )}
    >
      <span>{label}</span>
    </div>
  );
}
