"use client";

import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { ErrorState } from "@/components/shared/status-state";

export default function LocaleError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Route error:", error);
  }, [error]);

  return (
    <div className="container py-12">
      <ErrorState
        title="Something went wrong"
        description="An unexpected error occurred while rendering this page."
        action={<Button onClick={() => reset()}>Try again</Button>}
      />
    </div>
  );
}
