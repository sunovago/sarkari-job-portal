import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { ErrorState, LoadingState } from "@/components/shared/status-state";
import { Badge } from "@/components/ui/badge";

describe("UI foundation components", () => {
  it("renders LoadingState with accessible status role", () => {
    render(<LoadingState message="लोड हो रहा है..." />);
    expect(screen.getByRole("status")).toHaveTextContent("लोड हो रहा है...");
  });

  it("renders ErrorState with title and description", () => {
    render(<ErrorState title="Error" description="Something failed" />);
    expect(screen.getByText("Error")).toBeInTheDocument();
    expect(screen.getByText("Something failed")).toBeInTheDocument();
  });

  it("renders Badge variants", () => {
    render(<Badge variant="success">Healthy</Badge>);
    expect(screen.getByText("Healthy")).toBeInTheDocument();
  });
});
