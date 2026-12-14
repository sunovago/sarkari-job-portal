import { afterEach, describe, expect, it, vi } from "vitest";
import { fetchJobs, fetchJobBySlug } from "@/services/jobs.service";
import { fetchResults, fetchResultBySlug } from "@/services/examinations.service";
import {
  fetchCategoriesFromApi,
  fetchCategoryContent,
  fetchGlobalSearch,
} from "@/services/categories.service";
import { searchPortalContent } from "@/services/search.service";

function mockJsonResponse(payload: unknown, status = 200): Response {
  return new Response(JSON.stringify(payload), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

afterEach(() => {
  vi.restoreAllMocks();
});

describe("Backend API contract unwrapping and snake_case -> camelCase mapping", () => {
  it("unwraps ApiResponse and maps JobListingItem and JobDetail fields", async () => {
    const fetchSpy = vi
      .spyOn(globalThis, "fetch")
      .mockResolvedValueOnce(
        mockJsonResponse({
          success: true,
          message: "OK",
          data: [
            {
              id: "job-1",
              slug: "ssc-cgl-2026",
              title: "SSC CGL 2026",
              department: "SSC",
              organization: "Staff Selection Commission",
              recruitment_board: "SSC HQ",
              category: "SSC",
              qualification: "Graduate",
              location: "All India",
              employment_type: "PERMANENT",
              total_vacancies: 17727,
              application_start_date: "2026-06-01",
              application_end_date: "2026-07-01",
              last_updated: "2026-06-02",
              published_at: "2026-06-01T10:00:00Z",
              status: "APPLICATION_OPEN",
              short_description: "Combined Graduate Level Exam",
              language: "en",
            },
          ],
          meta: {
            page: 1,
            limit: 12,
            total: 1,
            total_pages: 1,
            has_next: false,
            has_previous: false,
          },
        })
      )
      .mockResolvedValueOnce(
        mockJsonResponse({
          success: true,
          message: "OK",
          data: {
            id: "job-1",
            slug: "ssc-cgl-2026",
            title: "SSC CGL 2026",
            department: "SSC",
            organization: "Staff Selection Commission",
            recruitment_board: "SSC HQ",
            category: "SSC",
            qualification: "Graduate",
            location: "All India",
            employment_type: "PERMANENT",
            total_vacancies: 17727,
            application_start_date: "2026-06-01",
            application_end_date: "2026-07-01",
            last_updated: "2026-06-02",
            published_at: "2026-06-01T10:00:00Z",
            status: "APPLICATION_OPEN",
            short_description: "Combined Graduate Level Exam",
            language: "en",
            fee: "100",
            minimum_age: 18,
            maximum_age: 30,
            age_relaxation: "As per rules",
            notification_date: "2026-06-01",
            exam_date: "2026-09-15",
            official_notification_url: "https://ssc.gov.in/notice.pdf",
            official_website_url: "https://ssc.gov.in",
            apply_online_url: "https://ssc.gov.in/apply",
            seo_title: "SSC CGL 2026",
            seo_description: "SSC CGL 2026 Notification",
          },
        })
      );

    const listRes = await fetchJobs({ page: 1, limit: 12 });
    expect(listRes.status).toBe("ok");
    expect(listRes.data.total).toBe(1);
    expect(listRes.data.totalPages).toBe(1);
    expect(listRes.data.items[0]?.totalVacancies).toBe(17727);
    expect(listRes.data.items[0]?.applicationEndDate).toBe("2026-07-01");
    expect(listRes.data.items[0]?.recruitmentBoard).toBe("SSC HQ");

    const detailRes = await fetchJobBySlug("ssc-cgl-2026");
    expect(detailRes.status).toBe("ok");
    expect(detailRes.data?.minimumAge).toBe(18);
    expect(detailRes.data?.applyOnlineUrl).toBe("https://ssc.gov.in/apply");
    expect(fetchSpy).toHaveBeenCalledTimes(2);
  });

  it("unwraps ApiResponse and maps ResultItem and ResultDetail fields", async () => {
    vi.spyOn(globalThis, "fetch")
      .mockResolvedValueOnce(
        mockJsonResponse({
          success: true,
          message: "OK",
          data: [
            {
              id: "res-1",
              slug: "upsc-cse-2026-result",
              title: "UPSC CSE Final Result 2026",
              organization: "UPSC",
              recruitment_board: "UPSC",
              examination_name: "Civil Services Examination",
              examination_year: 2026,
              examination_stage: "Final",
              category: "UPSC",
              result_type: "FINAL_RESULT",
              result_status: "DECLARED",
              examination_date: "2026-05-01",
              published_at: "2026-06-01",
              last_updated: "2026-06-01",
              result_url: "https://upsc.gov.in/result.pdf",
              language: "en",
            },
          ],
          meta: { page: 1, limit: 12, total: 1, total_pages: 1 },
        })
      )
      .mockResolvedValueOnce(
        mockJsonResponse({
          success: true,
          message: "OK",
          data: {
            id: "res-1",
            slug: "upsc-cse-2026-result",
            title: "UPSC CSE Final Result 2026",
            organization: "UPSC",
            recruitment_board: "UPSC",
            examination_name: "Civil Services Examination",
            examination_year: 2026,
            examination_stage: "Final",
            category: "UPSC",
            result_type: "FINAL_RESULT",
            result_status: "DECLARED",
            examination_date: "2026-05-01",
            published_at: "2026-06-01",
            last_updated: "2026-06-01",
            result_url: "https://upsc.gov.in/result.pdf",
            language: "en",
            merit_list_url: "https://upsc.gov.in/merit.pdf",
            cutoff_url: null,
            score_card_url: null,
            official_website_url: "https://upsc.gov.in",
            official_notification_url: null,
            short_description: "Final result declared",
            score_card_date: null,
            document_verification_date: null,
            access_instructions: [],
            important_instructions: [],
            documents: [],
            category_wise_cutoff: [{ category: "General", cutoff_marks: "953" }],
            related_admit_card: null,
            related_answer_key: null,
            related_job: null,
            seo_title: null,
            seo_description: null,
          },
        })
      );

    const listRes = await fetchResults({ page: 1 });
    expect(listRes.status).toBe("ok");
    expect(listRes.data.items[0]?.examinationName).toBe("Civil Services Examination");
    expect(listRes.data.items[0]?.resultStatus).toBe("DECLARED");

    const detailRes = await fetchResultBySlug("upsc-cse-2026-result");
    expect(detailRes.status).toBe("ok");
    expect(detailRes.data?.categoryWiseCutoff[0]?.cutoffMarks).toBe("953");
    expect(detailRes.data?.meritListUrl).toBe("https://upsc.gov.in/merit.pdf");
  });

  it("unwraps categories, category content, global search, and homepage searchPortalContent", async () => {
    vi.spyOn(globalThis, "fetch")
      .mockResolvedValueOnce(
        mockJsonResponse({
          success: true,
          message: "OK",
          data: [
            {
              id: "cat-1",
              slug: "graduate",
              name: "Graduate",
              localized_name: { hi: "स्नातक", en: "Graduate" },
              description: "Graduate jobs",
              localized_description: { hi: "स्नातक नौकरियां", en: "Graduate jobs" },
              type: "QUALIFICATION",
              parent_id: null,
              icon: "GraduationCap",
              display_order: 1,
              is_featured: true,
              is_active: true,
            },
          ],
        })
      )
      .mockResolvedValueOnce(
        mockJsonResponse({
          success: true,
          message: "OK",
          data: {
            category_slug: "graduate",
            jobs: [],
            results: [],
            admit_cards: [],
            answer_keys: [],
          },
        })
      )
      .mockResolvedValueOnce(
        mockJsonResponse({
          success: true,
          message: "OK",
          data: {
            query: "SSC",
            jobs: [
              {
                id: "job-1",
                slug: "ssc-cgl-2026",
                title: "SSC CGL 2026",
                department: "SSC",
                organization: "SSC",
                recruitment_board: null,
                category: "SSC",
                qualification: null,
                location: null,
                employment_type: null,
                total_vacancies: 5000,
                application_start_date: null,
                application_end_date: null,
                last_updated: "2026-06-01",
                published_at: "2026-06-01",
                status: "APPLICATION_OPEN",
                short_description: null,
                language: "en",
              },
            ],
            results: [],
            admit_cards: [],
            answer_keys: [],
          },
          meta: { page: 1, limit: 8, total: 1, total_pages: 1 },
        })
      );

    const cats = await fetchCategoriesFromApi("QUALIFICATION");
    expect(cats).toHaveLength(1);
    expect(cats[0]?.localizedName.en).toBe("Graduate");
    expect(cats[0]?.isFeatured).toBe(true);

    const catContent = await fetchCategoryContent("graduate", "en");
    expect(catContent.status).toBe("ok");
    expect(catContent.data.categorySlug).toBe("graduate");
    expect(catContent.data.admitCards).toEqual([]);

    const searchRes = await searchPortalContent({ query: "SSC", locale: "en", limit: 8 });
    expect(searchRes.status).toBe("success");
    expect(searchRes.data.total).toBe(1);
    expect(searchRes.data.items[0]).toEqual({
      id: "job-1",
      title: "SSC CGL 2026",
      type: "job",
      department: "SSC",
      publishedAt: "2026-06-01",
      href: "/en/jobs/ssc-cgl-2026",
    });
  });

  it("returns pending_backend in searchPortalContent when API is offline", async () => {
    vi.spyOn(globalThis, "fetch").mockRejectedValueOnce(new Error("connect ECONNREFUSED"));
    const res = await searchPortalContent({ query: "SSC", locale: "hi" });
    expect(res.status).toBe("pending_backend");
    expect(res.data.items).toEqual([]);
  });

  it("handles fetchGlobalSearch with meta.limit and snake_case nested items", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValueOnce(
      mockJsonResponse({
        success: true,
        message: "OK",
        data: {
          query: "railway",
          jobs: [],
          results: [],
          admit_cards: [
            {
              id: "ac-1",
              slug: "rrb-ntpc-admit-card",
              title: "RRB NTPC Admit Card",
              organization: "RRB",
              recruitment_board: "RRB",
              examination_name: "NTPC",
              examination_year: 2026,
              examination_stage: "CBT-1",
              category: "RAILWAY",
              release_date: "2026-06-05",
              examination_date: "2026-06-20",
              admit_card_status: "RELEASED",
              download_url: "https://indianrailways.gov.in/admit",
              language: "en",
            },
          ],
          answer_keys: [],
        },
        meta: { page: 1, limit: 12, total: 1, total_pages: 1 },
      })
    );

    const res = await fetchGlobalSearch({ q: "railway", language: "en" });
    expect(res.status).toBe("ok");
    expect(res.data.total).toBe(1);
    expect(res.data.limit).toBe(12);
    expect(res.data.admitCards[0]?.admitCardStatus).toBe("RELEASED");
    expect(res.data.admitCards[0]?.downloadUrl).toBe("https://indianrailways.gov.in/admit");
  });
});
