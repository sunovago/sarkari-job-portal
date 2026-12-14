import { SectionSkeleton } from "@/components/shared/status-state";
import { Skeleton } from "@/components/ui/skeleton";

export default function LatestJobsLoading() {
  return (
    <div className="container space-y-6 py-8 sm:py-10" aria-busy="true">
      <div className="space-y-2 border-b pb-5">
        <Skeleton className="h-4 w-40" />
        <Skeleton className="h-8 w-72" />
        <Skeleton className="h-4 w-96" />
      </div>
      <SectionSkeleton count={6} />
    </div>
  );
}
