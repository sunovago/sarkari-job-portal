import { cn } from "@/lib/utils";

export function AdFallback({
  behavior,
  label,
  minHeightClass,
  className,
}: {
  behavior: "HIDE" | "HOUSE_MESSAGE";
  label?: string;
  minHeightClass?: string;
  className?: string;
}) {
  if (behavior === "HIDE") {
    return null;
  }

  return (
    <div
      className={cn(
        "flex w-full items-center justify-center rounded-lg border border-dashed border-border/80 bg-muted/30 px-4 py-3 text-center text-xs text-muted-foreground",
        minHeightClass,
        className
      )}
    >
      <span>{label ?? "Advertisement Space"}</span>
    </div>
  );
}
