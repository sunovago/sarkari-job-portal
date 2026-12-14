import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { AdPlaceholder } from "@/components/shared/ad-placeholder";
import { OfflineState } from "@/components/shared/status-state";
import { ThemeProvider } from "@/components/shared/theme-provider";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { Pagination } from "@/components/ui/pagination";
import { AdmitCardsSection } from "@/features/home/components/admit-cards-section";
import { AnswerKeysSection } from "@/features/home/components/answer-keys-section";
import { ImportantInfoSection } from "@/features/home/components/important-info-section";
import { LatestJobsSection } from "@/features/home/components/latest-jobs-section";
import { LatestResultsSection } from "@/features/home/components/latest-results-section";
import { PopularCategoriesSection } from "@/features/home/components/popular-categories-section";
import { SearchBar } from "@/features/home/components/search-bar";
import { getDictionary } from "@/i18n/get-dictionary";

vi.mock("next/navigation", () => ({
  usePathname: () => "/hi",
  useRouter: () => ({ push: vi.fn() }),
}));

describe("Phase 2 homepage and layout components", () => {
  it("renders SiteHeader with navigation, language switcher, and mobile menu button", async () => {
    const dict = await getDictionary("en");
    render(
      <ThemeProvider attribute="class" defaultTheme="light">
        <SiteHeader locale="en" dict={dict} />
      </ThemeProvider>
    );

    expect(screen.getByRole("banner")).toBeInTheDocument();
    expect(screen.getByRole("navigation", { name: dict.nav.primaryLabel })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: dict.nav.home })).toHaveAttribute(
      "aria-current",
      "page"
    );
    expect(screen.getByRole("button", { name: dict.common.menu })).toHaveAttribute(
      "aria-expanded",
      "false"
    );
  });

  it("toggles mobile navigation drawer on click", async () => {
    const dict = await getDictionary("en");
    render(
      <ThemeProvider attribute="class" defaultTheme="light">
        <SiteHeader locale="en" dict={dict} />
      </ThemeProvider>
    );

    const menuButton = screen.getByRole("button", { name: dict.common.menu });
    fireEvent.click(menuButton);

    expect(screen.getByRole("navigation", { name: dict.nav.mobileLabel })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: dict.common.closeMenu })).toHaveAttribute(
      "aria-expanded",
      "true"
    );
  });

  it("renders SiteFooter with independent portal disclaimer", async () => {
    const dict = await getDictionary("hi");
    render(<SiteFooter locale="hi" dict={dict} />);

    expect(screen.getByRole("contentinfo")).toBeInTheDocument();
    expect(screen.getByText(dict.footer.aboutTitle)).toBeInTheDocument();
    expect(screen.getByText(dict.footer.disclaimer)).toBeInTheDocument();
  });

  it("handles SearchBar input, clear button, and pending-API submission", async () => {
    const dict = await getDictionary("en");
    render(
      <SearchBar
        locale="en"
        label={dict.hero.searchLabel}
        placeholder={dict.hero.searchPlaceholder}
        submitLabel={dict.hero.searchButton}
        clearLabel={dict.hero.clearSearch}
        loadingLabel={dict.hero.searchLoading}
        emptyLabel={dict.hero.searchEmpty}
        pendingApiLabel={dict.hero.searchPendingApi}
        errorLabel={dict.hero.searchError}
      />
    );

    const input = screen.getByPlaceholderText(dict.hero.searchPlaceholder);
    fireEvent.change(input, { target: { value: "SSC CGL" } });
    expect(input).toHaveValue("SSC CGL");

    const submitButton = screen.getByRole("button", { name: dict.hero.searchButton });
    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(screen.getByRole("status")).toHaveTextContent(dict.hero.searchPendingApi);
    });

    const clearButton = screen.getByRole("button", { name: dict.hero.clearSearch });
    fireEvent.click(clearButton);
    expect(input).toHaveValue("");
  });

  it("renders honest empty states across jobs, results, admit cards, answer keys, and info", async () => {
    const dict = await getDictionary("en");
    render(
      <>
        <LatestJobsSection jobs={[]} dict={dict} />
        <LatestResultsSection results={[]} dict={dict} />
        <AdmitCardsSection admitCards={[]} dict={dict} />
        <AnswerKeysSection answerKeys={[]} dict={dict} />
        <PopularCategoriesSection locale="en" dict={dict} />
        <ImportantInfoSection notices={[]} dict={dict} />
      </>
    );

    expect(screen.getByText(dict.jobs.emptyTitle)).toBeInTheDocument();
    expect(screen.getByText(dict.results.emptyTitle)).toBeInTheDocument();
    expect(screen.getByText(dict.admitCards.emptyTitle)).toBeInTheDocument();
    expect(screen.getByText(dict.answerKeys.emptyTitle)).toBeInTheDocument();
    expect(screen.getByText(dict.categories.items.ssc.name)).toBeInTheDocument();
    expect(screen.getByText(dict.categories.items.railway.name)).toBeInTheDocument();
    expect(screen.getAllByText(dict.importantInfo.emptyTitle)).toHaveLength(4);
  });

  it("renders design system helpers (Breadcrumb, Pagination, AdPlaceholder, OfflineState)", () => {
    render(
      <>
        <Breadcrumb
          ariaLabel="Breadcrumb"
          items={[{ label: "Home", href: "/en" }, { label: "Jobs" }]}
        />
        <Pagination
          currentPage={1}
          totalPages={3}
          ariaLabel="Pagination"
          previousLabel="Prev"
          nextLabel="Next"
        />
        <AdPlaceholder placement="sidebar" label="Ad Slot" />
        <OfflineState title="Offline" description="Check connection" />
      </>
    );

    expect(screen.getByRole("navigation", { name: "Breadcrumb" })).toBeInTheDocument();
    expect(screen.getByRole("navigation", { name: "Pagination" })).toBeInTheDocument();
    expect(screen.getByText("Ad Slot")).toBeInTheDocument();
    expect(screen.getByText("Offline")).toBeInTheDocument();
  });
});
