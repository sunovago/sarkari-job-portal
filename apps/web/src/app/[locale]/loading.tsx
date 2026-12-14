import { LoadingState } from "@/components/shared/status-state";

export default function LocaleLoading() {
  return (
    <div className="container py-10">
      <LoadingState message="Loading..." />
    </div>
  );
}
