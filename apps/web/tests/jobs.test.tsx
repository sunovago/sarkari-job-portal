import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import type { JobDetail, JobListingItem } from "@sarkari/shared";
import { JobCard } from "@/features/jobs/components/job-card";
import { JobDetailView } from "@/features/jobs/components/job-detail-view";
import { JobImportantLinks } from "@/features/jobs/components/job-important-links";
import { JobList } from "@/features/jobs/components/job-list";
import { JobPagination } from "@/features/jobs/components/job-pagination";
import { JobSearchBar } from "@/features/jobs/components/job-search-bar";
import { JobSortDropdown } from "@/features/jobs/components/job-sort-dropdown";
import { JobStatusBadge } from "@/features/jobs/components/job-status-badge";
import { MobileJobFilterDrawer } from "@/features/jobs/components/mobile-job-filter-drawer";
import { ShareJob } from "@/features/jobs/components/share-job";
import { getDictionary } from "@/i18n/get-dictionary";
import { isValidJobSlug, sanitizeExternalUrl } from "@/lib/url-safety";

const pushMock = vi.fn();

vi.mock("next/navigation", () => ({
  usePathname: () => "/en/jobs",
  useRouter: () => ({ push: pushMock }),
  useSearchParams: () => new URLSearchParams("category=SSC"),
}));

const SAMPLE_JOB_ITEM: JobListingItem = {
  id: "test-1",
  slug: "sample-recruitment-2026",
  title: "Sample Recruitment Examination 2026",
  department: "Department of Personnel",
  organization: "Sample Commission",
  recruitmentBoard: "Central Board",
  category: "SSC",
  qualification: "Graduate",
  location: "All India",
  employmentType: "PERMANENT",
  totalVacancies: 120,
  applicationStartDate: "2026-01-10",
  applicationEndDate: "2026-02-10",
  lastUpdated: "2026-01-11",
  publishedAt: "2026-01-10",
  status: "APPLICATION_OPEN",
  shortDescription: "Sample description for testing component rendering.",
  language: "en",
};

const SAMPLE_JOB_DETAIL: JobDetail = {
  ...SAMPLE_JOB_ITEM,
  fee: null,
  feeBreakdown: [
    { category: "General / OBC", amount: "₹100" },
    { category: "SC / ST / PwD", amount: "₹0", isWaived: true },
  ],
  feePaymentModes: ["UPI", "Net Banking"],
  minimumAge: 18,
  maximumAge: 30,
  ageCalculationDate: "2026-01-01",
  ageRelaxation: "As per rules",
  ageRelaxationNotes: ["OBC: 3 years", "SC/ST: 5 years"],
  notificationDate: "2026-01-05",
  feePaymentLastDate: "2026-02-11",
  correctionWindow: "2026-02-15 to 2026-02-17",
  admitCardDate: null,
  examDate: "2026-04-20",
  vacancyDetails: [{ label: "Assistant", total: 120, general: 60, obc: 30, sc: 20, st: 10 }],
  eligibility: {
    educationalQualification: "Bachelor Degree",
    nationality: "Indian",
  },
  selectionProcess: [
    { order: 1, name: "Written Examination" },
    { order: 2, name: "Document Verification" },
  ],
  examPattern: [
    {
      stage: "Tier 1",
      subject: "General Awareness",
      questions: 50,
      maxMarks: 100,
      duration: "60 mins",
      negativeMarking: "0.25",
    },
  ],
  syllabus: [{ subject: "General Awareness", topics: ["Current Affairs", "History"] }],
  syllabusDocumentUrl: "https://example.org/syllabus.pdf",
  requiredDocuments: ["Photo ID", "Educational Certificates"],
  importantInstructions: ["Verify details before final submission."],
  officialNotificationUrl: "https://example.org/notice.pdf",
  officialWebsiteUrl: "https://example.org",
  applyOnlineUrl: "https://example.org/apply",
  seoTitle: null,
  seoDescription: null,
};

describe("Phase 3 URL safety and slug validation", () => {
  it("accepts only http/https external URLs and rejects unsafe schemes", () => {
    expect(sanitizeExternalUrl("https://ssc.gov.in/notice.pdf")).toBe(
      "https://ssc.gov.in/notice.pdf"
    );
    expect(sanitizeExternalUrl("http://example.org/apply")).toBe("http://example.org/apply");
    expect(sanitizeExternalUrl("javascript:alert(1)")).toBeNull();
    expect(sanitizeExternalUrl("data:text/html,<script>alert(1)</script>")).toBeNull();
    expect(sanitizeExternalUrl("ftp://example.org/file.pdf")).toBeNull();
    expect(sanitizeExternalUrl("")).toBeNull();
  });

  it("validates kebab-case job slugs", () => {
    expect(isValidJobSlug("ssc-cgl-2026")).toBe(true);
    expect(isValidJobSlug("../admin")).toBe(false);
    expect(isValidJobSlug("invalid slug")).toBe(false);
  });
});

describe("Phase 3 job listing and detail components", () => {
  it("renders JobStatusBadge in Hindi and English", async () => {
    const hi = await getDictionary("hi");
    const en = await getDictionary("en");

    const { rerender } = render(<JobStatusBadge status="APPLICATION_OPEN" dict={en} />);
    expect(screen.getByText(en.jobsModule.statuses.APPLICATION_OPEN)).toBeInTheDocument();

    rerender(<JobStatusBadge status="EXAM_SCHEDULED" dict={hi} />);
    expect(screen.getByText(hi.jobsModule.statuses.EXAM_SCHEDULED)).toBeInTheDocument();
  });

  it("renders JobCard with full and missing optional fields", async () => {
    const dict = await getDictionary("en");
    const minimalJob: JobListingItem = {
      ...SAMPLE_JOB_ITEM,
      totalVacancies: null,
      qualification: null,
      applicationEndDate: null,
      lastUpdated: null,
    };

    render(<JobCard job={minimalJob} locale="en" dict={dict} />);
    expect(screen.getByText(minimalJob.title)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: dict.jobsModule.card.viewDetails })).toHaveAttribute(
      "href",
      "/en/jobs/sample-recruitment-2026"
    );
  });

  it("handles JobSearchBar, JobSortDropdown, JobPagination, and MobileJobFilterDrawer", async () => {
    const dict = await getDictionary("en");
    pushMock.mockClear();

    render(
      <>
        <JobSearchBar
          label={dict.jobsModule.searchLabel}
          placeholder={dict.jobsModule.searchPlaceholder}
          submitLabel={dict.jobsModule.searchButton}
          clearLabel={dict.jobsModule.clearSearch}
        />
        <JobSortDropdown currentSort="last_updated" dict={dict} />
        <JobPagination currentPage={1} totalPages={3} dict={dict} />
        <MobileJobFilterDrawer
          initialValues={{
            category: "SSC",
            qualification: "",
            state: "",
            department: "",
            employment_type: "",
            status: "",
          }}
          dict={dict}
        />
      </>
    );

    const searchInput = screen.getByPlaceholderText(dict.jobsModule.searchPlaceholder);
    fireEvent.change(searchInput, { target: { value: "Railway" } });
    fireEvent.click(screen.getByRole("button", { name: dict.jobsModule.searchButton }));
    expect(pushMock).toHaveBeenCalled();

    const sortSelect = screen.getByLabelText(`${dict.jobsModule.sortLabel}:`);
    fireEvent.change(sortSelect, { target: { value: "title" } });
    expect(pushMock).toHaveBeenCalledTimes(2);

    fireEvent.click(screen.getByRole("button", { name: "2" }));
    expect(pushMock).toHaveBeenCalledTimes(3);

    fireEvent.click(screen.getByRole("button", { name: dict.jobsModule.openFilters }));
    expect(screen.getByRole("dialog", { name: dict.jobsModule.filtersTitle })).toBeInTheDocument();
  });

  it("renders JobList empty, unavailable, and error states", async () => {
    const dict = await getDictionary("en");
    const { rerender } = render(
      <JobList items={[]} status="ok" locale="en" dict={dict} retryHref="/en/jobs" />
    );
    expect(screen.getByText(dict.jobsModule.emptyState.title)).toBeInTheDocument();

    rerender(
      <JobList items={[]} status="unavailable" locale="en" dict={dict} retryHref="/en/jobs" />
    );
    expect(screen.getByText(dict.jobsModule.unavailableState.title)).toBeInTheDocument();

    rerender(<JobList items={[]} status="error" locale="en" dict={dict} retryHref="/en/jobs" />);
    expect(screen.getByText(dict.jobsModule.errorState.title)).toBeInTheDocument();
  });

  it("renders JobDetailView and strips unsafe external links", async () => {
    const dict = await getDictionary("en");
    render(
      <JobDetailView
        job={SAMPLE_JOB_DETAIL}
        relatedJobs={[SAMPLE_JOB_ITEM]}
        locale="en"
        dict={dict}
      />
    );

    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(SAMPLE_JOB_DETAIL.title);
    expect(screen.getByText(dict.jobsModule.detail.importantDatesTitle)).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: dict.jobsModule.detail.feeTitle })
    ).toBeInTheDocument();
    expect(screen.getByText(dict.jobsModule.detail.ageLimitTitle)).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: dict.jobsModule.detail.vacancyTitle })
    ).toBeInTheDocument();
    expect(screen.getByText(dict.jobsModule.detail.eligibilityTitle)).toBeInTheDocument();
    expect(screen.getByText(dict.jobsModule.detail.selectionProcessTitle)).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: dict.jobsModule.detail.examPatternTitle })
    ).toBeInTheDocument();
    expect(screen.getByText(dict.jobsModule.detail.syllabusTitle)).toBeInTheDocument();
    expect(screen.getByText(dict.jobsModule.detail.requiredDocumentsTitle)).toBeInTheDocument();
    expect(screen.getByText(dict.jobsModule.detail.importantLinksTitle)).toBeInTheDocument();
    expect(screen.getByText(dict.jobsModule.detail.relatedJobsTitle)).toBeInTheDocument();
  });

  it("shows unavailable message when all official links are missing or unsafe", async () => {
    const dict = await getDictionary("en");
    const unsafeJob: JobDetail = {
      ...SAMPLE_JOB_DETAIL,
      applyOnlineUrl: "javascript:alert(1)",
      officialNotificationUrl: null,
      officialWebsiteUrl: "data:text/html,bad",
      syllabusDocumentUrl: null,
    };

    render(<JobImportantLinks job={unsafeJob} dict={dict} />);
    expect(screen.getByText(dict.jobsModule.detail.links.unavailable)).toBeInTheDocument();
  });

  it("handles ShareJob copy feedback", async () => {
    const dict = await getDictionary("en");
    Object.assign(navigator, {
      clipboard: { writeText: vi.fn().mockResolvedValue(undefined) },
    });

    render(<ShareJob title="Sample Job" url="https://example.org/en/jobs/sample" dict={dict} />);
    fireEvent.click(screen.getByRole("button", { name: dict.jobsModule.detail.shareCopy }));

    await waitFor(() => {
      expect(screen.getByText(dict.jobsModule.detail.shareCopied)).toBeInTheDocument();
    });
  });
});
