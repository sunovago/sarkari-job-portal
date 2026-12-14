import React from "react";
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { DynamicContentPage } from "@/features/dynamic-content/components/dynamic-content-page";
import type { ContentEntryPublicDetail } from "@/types/content";

const SAMPLE_ENTRY: ContentEntryPublicDetail = {
  id: "entry-1",
  slug: "up-police-si-2027",
  contentTypeCode: "recruitment",
  routePrefix: "",
  title: "UP Police SI Recruitment 2027",
  shortDescription: "Official recruitment notification details.",
  categoryCode: "POLICE",
  department: "UP Police",
  organization: "UPPRPB",
  recruitmentBoard: "UPPRPB",
  applicationStatus: "APPLICATION_OPEN",
  advertisementNumber: "ADVT-2027-01",
  postName: "Sub Inspector",
  totalVacancies: 4543,
  qualificationCategory: "Graduate",
  employmentType: "PERMANENT",
  jobLocation: "Uttar Pradesh",
  applicationStartDate: "2027-01-10",
  applicationEndDate: "2027-02-10",
  examDate: "2027-05-20",
  resultDate: null,
  publishedAt: "2027-01-10T09:00:00Z",
  updatedAt: "2027-01-11T09:00:00Z",
  language: "en",
  summary: null,
  notificationDate: "2027-01-08",
  officialSourceUrl: "https://uppbpb.gov.in",
  notificationNumber: "ADVT-2027-01",
  lastVerifiedAt: "2027-01-11T09:00:00Z",
  verificationNotes: null,
  correctionHistory: [],
  structuredData: {},
  seoTitle: "UP Police SI 2027",
  seoDescription: "UP Police SI 2027 details",
  availableLanguages: ["hi", "en"],
  isFallbackLanguage: false,
  sections: [
    {
      id: "sec-1",
      sectionKey: "important_dates",
      sectionType: "date_table",
      title: "Important Dates",
      sortOrder: 0,
      payload: {
        columns: ["Event", "Date"],
        rows: [{ Event: "Application Start", Date: "2027-01-10" }],
      },
    },
    {
      id: "sec-2",
      sectionKey: "selection_process",
      sectionType: "timeline",
      title: "Selection Process",
      sortOrder: 1,
      payload: {
        steps: [{ title: "Written Exam" }, { title: "PET / PST" }],
      },
    },
    {
      id: "sec-3",
      sectionKey: "important_links",
      sectionType: "important_links",
      title: "Important Links",
      sortOrder: 2,
      payload: {
        links: [
          { label: "Apply Online", url: "https://uppbpb.gov.in/apply" },
          { label: "Unsafe Link", url: "javascript:alert(1)" },
        ],
      },
    },
    {
      id: "sec-4",
      sectionKey: "faqs",
      sectionType: "faq",
      title: "Frequently Asked Questions",
      sortOrder: 3,
      payload: {
        items: [{ question: "What is the total vacancy?", answer: "4543 posts." }],
      },
    },
  ],
  related: [
    {
      id: "rel-1",
      slug: "up-police-si-syllabus-2027",
      contentTypeCode: "syllabus",
      routePrefix: "syllabus",
      title: "UP Police SI Syllabus 2027",
      relationType: "related_syllabus",
      publishedAt: "2027-01-10T09:00:00Z",
    },
  ],
};

describe("P13 Universal DynamicContentPage", () => {
  it("renders metadata, dynamic tables, timelines, FAQs, safe links, and strips unsafe links", () => {
    render(<DynamicContentPage entry={SAMPLE_ENTRY} locale="en" />);

    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(
      "UP Police SI Recruitment 2027"
    );
    expect(screen.getByText("4543")).toBeInTheDocument();
    expect(screen.getByText("Application Start")).toBeInTheDocument();
    expect(screen.getByText("Written Exam")).toBeInTheDocument();
    expect(screen.getByText("What is the total vacancy?")).toBeInTheDocument();
    expect(screen.getByText("Apply Online")).toBeInTheDocument();
    expect(screen.queryByText("Unsafe Link")).not.toBeInTheDocument();
    expect(screen.getByText("UP Police SI Syllabus 2027")).toBeInTheDocument();
  });

  it("renders Hindi fallback banner when translation is unavailable", () => {
    render(
      <DynamicContentPage
        entry={{ ...SAMPLE_ENTRY, isFallbackLanguage: true, language: "en" }}
        locale="hi"
      />
    );
    expect(screen.getByText(/हिन्दी अनुवाद अभी उपलब्ध नहीं है/)).toBeInTheDocument();
  });
});
