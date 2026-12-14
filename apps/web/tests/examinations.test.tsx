import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import type {
  AdmitCardDetail,
  AdmitCardItemData,
  AnswerKeyDetail,
  AnswerKeyItemData,
  ResultDetail,
  ResultItem,
} from "@sarkari/shared";
import { AdmitCardCard } from "@/features/admit-cards/components/admit-card-card";
import { AdmitCardDetailView } from "@/features/admit-cards/components/admit-card-detail-view";
import { AdmitCardDownloadSection } from "@/features/admit-cards/components/admit-card-download-section";
import { AdmitCardStatusBadge } from "@/features/admit-cards/components/admit-card-status-badge";
import { AnswerKeyCard } from "@/features/answer-keys/components/answer-key-card";
import { AnswerKeyDetailView } from "@/features/answer-keys/components/answer-key-detail-view";
import { AnswerKeyDocumentList } from "@/features/answer-keys/components/answer-key-document-list";
import { AnswerKeyObjectionSection } from "@/features/answer-keys/components/answer-key-objection-section";
import { AnswerKeyStatusBadge } from "@/features/answer-keys/components/answer-key-status-badge";
import { ExaminationPagination } from "@/features/examinations/components/examination-pagination";
import { ExaminationSearchBar } from "@/features/examinations/components/examination-search-bar";
import { ExaminationSortDropdown } from "@/features/examinations/components/examination-sort-dropdown";
import { MobileFilterDrawer } from "@/features/examinations/components/mobile-filter-drawer";
import { RelatedExaminations } from "@/features/examinations/components/related-examinations";
import { ResultCard } from "@/features/results/components/result-card";
import { ResultDetailView } from "@/features/results/components/result-detail-view";
import { ResultList } from "@/features/results/components/result-list";
import { ResultStatusBadge } from "@/features/results/components/result-status-badge";
import { getDictionary } from "@/i18n/get-dictionary";

const pushMock = vi.fn();

vi.mock("next/navigation", () => ({
  usePathname: () => "/en/results",
  useRouter: () => ({ push: pushMock }),
  useSearchParams: () => new URLSearchParams(""),
}));

const SAMPLE_RESULT: ResultItem = {
  id: "res-1",
  slug: "sample-cgl-result-2026",
  title: "Sample CGL Tier 1 Result 2026",
  organization: "Sample Commission",
  recruitmentBoard: "Central Board",
  examinationName: "Combined Graduate Level Exam",
  examinationYear: 2026,
  examinationStage: "Tier 1",
  category: "SSC",
  resultType: "PRELIMINARY_RESULT",
  resultStatus: "DECLARED",
  examinationDate: "2026-03-10",
  publishedAt: "2026-04-05",
  lastUpdated: "2026-04-06",
  resultUrl: "https://example.org/result.pdf",
  language: "en",
};

const SAMPLE_RESULT_DETAIL: ResultDetail = {
  ...SAMPLE_RESULT,
  meritListUrl: "https://example.org/merit.pdf",
  cutoffUrl: null,
  scoreCardUrl: "https://example.org/scorecard",
  officialWebsiteUrl: "https://example.org",
  officialNotificationUrl: null,
  shortDescription: "Tier 1 result summary.",
  scoreCardDate: "2026-04-10",
  documentVerificationDate: null,
  accessInstructions: ["Visit official website", "Open Result section"],
  importantInstructions: [],
  documents: [],
  categoryWiseCutoff: [
    { category: "General", cutoffMarks: "145.5", stage: "Tier 1", notes: null },
  ],
  relatedAdmitCard: { slug: "sample-admit-2026", title: "Sample Admit Card", module: "admit_card" },
  relatedAnswerKey: null,
  relatedJob: { slug: "sample-job-2026", title: "Sample Recruitment", module: "job" },
  seoTitle: null,
  seoDescription: null,
};

const SAMPLE_ADMIT_CARD: AdmitCardItemData = {
  id: "ac-1",
  slug: "sample-admit-2026",
  title: "Sample Exam Admit Card 2026",
  organization: "Sample Board",
  recruitmentBoard: null,
  examinationName: "Sample Entrance Test",
  examinationYear: 2026,
  examinationStage: "CBT",
  category: "RAILWAY",
  releaseDate: "2026-05-01",
  examinationDate: "2026-05-15",
  admitCardStatus: "DOWNLOAD_AVAILABLE",
  downloadUrl: "https://example.org/admit-card",
  language: "en",
};

const SAMPLE_ADMIT_CARD_DETAIL: AdmitCardDetail = {
  ...SAMPLE_ADMIT_CARD,
  applicationDate: "2026-01-15",
  reportingTime: "08:30 AM",
  shiftDetails: "Morning Shift (09:30 AM - 11:30 AM)",
  examCityUrl: "https://example.org/city",
  officialNotificationUrl: null,
  officialWebsiteUrl: "https://example.org",
  requiredLoginFields: ["Registration Number", "Date of Birth"],
  printedDetailsChecklist: ["Candidate Name", "Exam Centre Address"],
  instructions: ["Carry original photo ID."],
  shortDescription: "Admit card released.",
  relatedResult: null,
  relatedAnswerKey: null,
  relatedJob: null,
  seoTitle: null,
  seoDescription: null,
};

const SAMPLE_ANSWER_KEY: AnswerKeyItemData = {
  id: "ak-1",
  slug: "sample-key-2026",
  title: "Sample Exam Provisional Answer Key 2026",
  organization: "Sample Commission",
  examinationName: "Sample Exam 2026",
  examinationYear: 2026,
  examinationStage: "Paper 1",
  category: "UPSC",
  answerKeyType: "PROVISIONAL",
  answerKeyStatus: "OBJECTION_WINDOW_OPEN",
  publishedAt: "2026-06-01",
  objectionEndDate: "2026-06-07",
  downloadUrl: "https://example.org/key.pdf",
  language: "en",
};

const SAMPLE_ANSWER_KEY_DETAIL: AnswerKeyDetail = {
  ...SAMPLE_ANSWER_KEY,
  examinationDate: "2026-05-25",
  provisionalReleaseDate: "2026-06-01",
  objectionStartDate: "2026-06-02",
  finalReleaseDate: null,
  availablePaperSets: ["Set A", "Set B"],
  answerKeyDocuments: [
    { id: "d1", title: "Set A Answer Key", documentType: "PDF", url: "https://example.org/set-a.pdf" },
  ],
  questionPaperDocuments: [],
  responseSheetUrl: null,
  objectionUrl: "https://example.org/objection",
  objectionFee: "₹100 per question",
  objectionInstructions: ["Log in to official portal", "Select question ID"],
  objectionRequiredDocuments: ["Standard textbook reference"],
  officialWebsiteUrl: "https://example.org",
  instructions: [],
  shortDescription: "Provisional answer key released.",
  relatedResult: null,
  relatedAdmitCard: null,
  relatedJob: null,
  seoTitle: null,
  seoDescription: null,
};

describe("Phase 4 Results module", () => {
  it("renders ResultStatusBadge, ResultCard, and ResultDetailView with cut-off table", async () => {
    const dict = await getDictionary("en");
    const { rerender } = render(<ResultStatusBadge status="DECLARED" dict={dict} />);
    expect(screen.getByText(dict.resultsModule.statuses.DECLARED)).toBeInTheDocument();

    rerender(<ResultCard result={SAMPLE_RESULT} locale="en" dict={dict} />);
    expect(screen.getByText(SAMPLE_RESULT.examinationName)).toBeInTheDocument();

    rerender(<ResultDetailView result={SAMPLE_RESULT_DETAIL} locale="en" dict={dict} />);
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(SAMPLE_RESULT_DETAIL.title);
    expect(screen.getByRole("heading", { name: dict.resultsModule.detail.cutoffTitle })).toBeInTheDocument();
    expect(screen.getByText("145.5")).toBeInTheDocument();
    expect(screen.getByText("Sample Admit Card")).toBeInTheDocument();
  });

  it("renders ResultList empty, unavailable, and error states", async () => {
    const dict = await getDictionary("hi");
    const { rerender } = render(
      <ResultList items={[]} status="ok" locale="hi" dict={dict} retryHref="/hi/results" />
    );
    expect(screen.getByText(dict.resultsModule.emptyTitle)).toBeInTheDocument();

    rerender(
      <ResultList items={[]} status="unavailable" locale="hi" dict={dict} retryHref="/hi/results" />
    );
    expect(screen.getByText(dict.examCommon.serviceUnavailableTitle)).toBeInTheDocument();

    rerender(
      <ResultList items={[]} status="error" locale="hi" dict={dict} retryHref="/hi/results" />
    );
    expect(screen.getByText(dict.examCommon.loadErrorTitle)).toBeInTheDocument();
  });
});

describe("Phase 4 Admit Cards module", () => {
  it("renders AdmitCardStatusBadge, AdmitCardCard, and AdmitCardDetailView", async () => {
    const dict = await getDictionary("en");
    const { rerender } = render(<AdmitCardStatusBadge status="RELEASED" dict={dict} />);
    expect(screen.getByText(dict.admitCardsModule.statuses.RELEASED)).toBeInTheDocument();

    rerender(<AdmitCardCard admitCard={SAMPLE_ADMIT_CARD} locale="en" dict={dict} />);
    expect(screen.getByText(SAMPLE_ADMIT_CARD.examinationName)).toBeInTheDocument();

    rerender(<AdmitCardDetailView admitCard={SAMPLE_ADMIT_CARD_DETAIL} locale="en" dict={dict} />);
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(
      SAMPLE_ADMIT_CARD_DETAIL.title
    );
    expect(
      screen.getByText(dict.admitCardsModule.detail.officialPortalDisclaimer)
    ).toBeInTheDocument();
  });

  it("handles missing or unsafe admit card download URLs", async () => {
    const dict = await getDictionary("en");
    const unsafeCard: AdmitCardDetail = {
      ...SAMPLE_ADMIT_CARD_DETAIL,
      downloadUrl: "javascript:alert(1)",
      examCityUrl: null,
      officialNotificationUrl: null,
      officialWebsiteUrl: null,
    };

    render(<AdmitCardDownloadSection admitCard={unsafeCard} dict={dict} />);
    expect(screen.getByText(dict.jobsModule.detail.links.unavailable)).toBeInTheDocument();
  });
});

describe("Phase 4 Answer Keys module", () => {
  it("renders AnswerKeyStatusBadge, AnswerKeyCard, and AnswerKeyDetailView", async () => {
    const dict = await getDictionary("en");
    const { rerender } = render(<AnswerKeyStatusBadge status="OBJECTION_WINDOW_OPEN" dict={dict} />);
    expect(screen.getByText(dict.answerKeysModule.statuses.OBJECTION_WINDOW_OPEN)).toBeInTheDocument();

    rerender(<AnswerKeyCard answerKey={SAMPLE_ANSWER_KEY} locale="en" dict={dict} />);
    expect(screen.getByText(SAMPLE_ANSWER_KEY.examinationName)).toBeInTheDocument();

    rerender(<AnswerKeyDetailView answerKey={SAMPLE_ANSWER_KEY_DETAIL} locale="en" dict={dict} />);
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(
      SAMPLE_ANSWER_KEY_DETAIL.title
    );
    expect(screen.getByText("Set A Answer Key")).toBeInTheDocument();
    expect(screen.getByText(dict.answerKeysModule.detail.raiseObjection)).toBeInTheDocument();
  });

  it("handles missing objection deadline and unsafe document URLs", async () => {
    const dict = await getDictionary("en");
    const minimalKey: AnswerKeyDetail = {
      ...SAMPLE_ANSWER_KEY_DETAIL,
      answerKeyDocuments: [
        { id: "bad", title: "Unsafe", documentType: "PDF", url: "javascript:void(0)" },
      ],
      questionPaperDocuments: [],
      downloadUrl: null,
      responseSheetUrl: null,
      objectionEndDate: null,
      objectionUrl: null,
      objectionFee: null,
      objectionInstructions: [],
      objectionRequiredDocuments: [],
    };

    render(
      <>
        <AnswerKeyDocumentList answerKey={minimalKey} dict={dict} />
        <AnswerKeyObjectionSection answerKey={minimalKey} dict={dict} />
      </>
    );

    expect(screen.getByText(dict.jobsModule.detail.links.unavailable)).toBeInTheDocument();
    expect(screen.queryByText(dict.answerKeysModule.detail.objectionTitle)).not.toBeInTheDocument();
  });
});

describe("Phase 4 shared examination controls", () => {
  it("supports search, sort, pagination, filter drawer, and related examination links", async () => {
    const dict = await getDictionary("en");
    pushMock.mockClear();

    render(
      <>
        <ExaminationSearchBar
          label={dict.examCommon.searchLabel}
          placeholder={dict.examCommon.searchPlaceholder}
          submitLabel={dict.jobsModule.searchButton}
          clearLabel={dict.jobsModule.clearSearch}
        />
        <ExaminationSortDropdown currentSort="published_newest" dict={dict} />
        <ExaminationPagination currentPage={1} totalPages={2} dict={dict} />
        <MobileFilterDrawer
          initialValues={{ category: "", organization: "", year: "", status: "", type: "" }}
          statusOptions={[{ value: "", label: dict.jobsModule.allOption }]}
          dict={dict}
        />
        <RelatedExaminations
          items={[{ slug: "test-job", title: "Test Job", module: "job" }, null]}
          locale="en"
          dict={dict}
        />
      </>
    );

    fireEvent.change(screen.getByPlaceholderText(dict.examCommon.searchPlaceholder), {
      target: { value: "UPSC" },
    });
    fireEvent.click(screen.getByRole("button", { name: dict.jobsModule.searchButton }));
    expect(pushMock).toHaveBeenCalled();

    fireEvent.change(screen.getByLabelText(`${dict.jobsModule.sortLabel}:`), {
      target: { value: "title_asc" },
    });
    expect(pushMock).toHaveBeenCalledTimes(2);

    fireEvent.click(screen.getByRole("button", { name: "2" }));
    expect(pushMock).toHaveBeenCalledTimes(3);

    fireEvent.click(screen.getByRole("button", { name: dict.jobsModule.openFilters }));
    expect(screen.getByRole("dialog", { name: dict.jobsModule.filtersTitle })).toBeInTheDocument();
    expect(screen.getByText("Test Job")).toBeInTheDocument();
  });
});
