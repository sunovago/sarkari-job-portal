import React from "react";
import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { StatusBadge } from "@/features/admin/status-badge";
import AdminLoginPage from "@/app/admin/login/page";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ replace: vi.fn(), push: vi.fn() }),
  usePathname: () => "/admin/login",
}));

vi.mock("@/features/admin/admin-context", () => ({
  useAdminAuth: () => ({
    user: null,
    isLoading: false,
    error: null,
    refreshUser: vi.fn(),
    logout: vi.fn(),
    hasPermission: () => false,
  }),
}));

describe("Admin CMS UI", () => {
  it("renders workflow status badges with readable labels", () => {
    render(
      <div>
        <StatusBadge status="IN_REVIEW" />
        <StatusBadge status="PUBLISHED" />
        <StatusBadge status="CHANGES_REQUESTED" />
      </div>
    );
    expect(screen.getByText("IN REVIEW")).toBeInTheDocument();
    expect(screen.getByText("PUBLISHED")).toBeInTheDocument();
    expect(screen.getByText("CHANGES REQUESTED")).toBeInTheDocument();
  });

  it("renders Admin Login form without hardcoded credentials", () => {
    render(<AdminLoginPage />);
    expect(screen.getByRole("heading", { name: /Admin CMS Sign In/i })).toBeInTheDocument();
    const emailInput = screen.getByLabelText(/Email Address/i) as HTMLInputElement;
    const passwordInput = screen.getByLabelText(/Password/i) as HTMLInputElement;
    expect(emailInput.value).toBe("");
    expect(passwordInput.value).toBe("");
  });
});
