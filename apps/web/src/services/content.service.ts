import type { Locale, PaginatedResponse } from "@sarkari/shared";
import { ApiClientError, apiClient } from "@/lib/api-client";
import { unwrapApiData, unwrapPaginatedResponse } from "@/lib/api-mappers";
import { isValidSlug } from "@/lib/url-safety";
import type {
  ContentDashboardStats,
  ContentEntryAdminDetail,
  ContentEntryAdminListItem,
  ContentEntryPublicDetail,
  ContentEntryPublicListItem,
  ContentRevisionItem,
  ContentSectionPresetItem,
  ContentSlugResolveResponse,
  ContentTemplateItem,
  ContentTypeCode,
  ContentTypeItem,
} from "@/types/content";

export const publicContentService = {
  async listContentTypes(): Promise<ContentTypeItem[]> {
    try {
      const raw = await apiClient.get<unknown>("/api/v1/content-types", { timeoutMs: 2500 });
      const data = unwrapApiData<ContentTypeItem[]>(raw);
      return Array.isArray(data) ? data : [];
    } catch {
      return [];
    }
  },

  async listPublicContent(params?: {
    page?: number;
    limit?: number;
    search?: string;
    contentType?: ContentTypeCode;
    categoryCode?: string;
    language?: Locale;
  }): Promise<PaginatedResponse<ContentEntryPublicListItem>> {
    const qs = new URLSearchParams();
    if (params?.page) qs.set("page", String(params.page));
    if (params?.limit) qs.set("limit", String(params.limit));
    if (params?.search) qs.set("search", params.search);
    if (params?.contentType) qs.set("content_type", params.contentType);
    if (params?.categoryCode) qs.set("category_code", params.categoryCode);
    if (params?.language) qs.set("language", params.language);
    const suffix = qs.toString();
    try {
      const raw = await apiClient.get<unknown>(
        `/api/v1/content${suffix ? `?${suffix}` : ""}`,
        { timeoutMs: 3000 }
      );
      return unwrapPaginatedResponse<ContentEntryPublicListItem>(
        raw,
        params?.page ?? 1,
        params?.limit ?? 12
      );
    } catch {
      return {
        items: [],
        total: 0,
        page: params?.page ?? 1,
        limit: params?.limit ?? 12,
        totalPages: 0,
      };
    }
  },

  async resolveBySlug(
    slug: string,
    language: Locale = "hi",
    contentType?: ContentTypeCode
  ): Promise<ContentSlugResolveResponse | null> {
    if (!isValidSlug(slug)) return null;
    const qs = new URLSearchParams({ language });
    if (contentType) qs.set("content_type", contentType);
    try {
      const raw = await apiClient.get<unknown>(
        `/api/v1/content/resolve/${encodeURIComponent(slug)}?${qs.toString()}`,
        { timeoutMs: 3000 }
      );
      return unwrapApiData<ContentSlugResolveResponse>(raw);
    } catch (err) {
      if (err instanceof ApiClientError && (err.status === 404 || err.status === 0)) {
        return null;
      }
      return null;
    }
  },

  async getByTypeAndSlug(
    contentType: ContentTypeCode,
    slug: string,
    language: Locale = "hi"
  ): Promise<ContentEntryPublicDetail | null> {
    if (!isValidSlug(slug)) return null;
    try {
      const raw = await apiClient.get<unknown>(
        `/api/v1/content/${encodeURIComponent(contentType)}/${encodeURIComponent(slug)}?language=${language}`,
        { timeoutMs: 3000 }
      );
      return unwrapApiData<ContentEntryPublicDetail>(raw);
    } catch {
      return null;
    }
  },
};

const ADMIN_CONTENT = "/api/v1/admin/content";

export const adminContentService = {
  async getStats(): Promise<ContentDashboardStats> {
    const raw = await apiClient.get<unknown>(`${ADMIN_CONTENT}/stats`);
    return unwrapApiData<ContentDashboardStats>(raw);
  },

  async listContent(params?: {
    contentType?: ContentTypeCode;
    publicationStatus?: string;
    includeDeleted?: boolean;
    search?: string;
  }): Promise<ContentEntryAdminListItem[]> {
    const qs = new URLSearchParams();
    if (params?.contentType) qs.set("content_type", params.contentType);
    if (params?.publicationStatus) qs.set("publication_status", params.publicationStatus);
    if (params?.includeDeleted) qs.set("include_deleted", "true");
    if (params?.search) qs.set("search", params.search);
    const suffix = qs.toString();
    const raw = await apiClient.get<unknown>(`${ADMIN_CONTENT}${suffix ? `?${suffix}` : ""}`);
    return unwrapApiData<ContentEntryAdminListItem[]>(raw);
  },

  async getContent(id: string): Promise<ContentEntryAdminDetail> {
    const raw = await apiClient.get<unknown>(`${ADMIN_CONTENT}/${encodeURIComponent(id)}`);
    return unwrapApiData<ContentEntryAdminDetail>(raw);
  },

  async createContent(payload: Record<string, unknown>): Promise<ContentEntryAdminDetail> {
    const raw = await apiClient.post<unknown>(ADMIN_CONTENT, payload);
    return unwrapApiData<ContentEntryAdminDetail>(raw);
  },

  async updateContent(
    id: string,
    payload: Record<string, unknown>
  ): Promise<ContentEntryAdminDetail> {
    const raw = await apiClient.put<unknown>(`${ADMIN_CONTENT}/${encodeURIComponent(id)}`, payload);
    return unwrapApiData<ContentEntryAdminDetail>(raw);
  },

  async deleteContent(id: string): Promise<{ deleted: boolean }> {
    const raw = await apiClient.delete<unknown>(`${ADMIN_CONTENT}/${encodeURIComponent(id)}`);
    return unwrapApiData<{ deleted: boolean }>(raw);
  },

  async duplicateContent(id: string): Promise<ContentEntryAdminDetail> {
    const raw = await apiClient.post<unknown>(
      `${ADMIN_CONTENT}/${encodeURIComponent(id)}/duplicate`
    );
    return unwrapApiData<ContentEntryAdminDetail>(raw);
  },

  async workflowAction(
    id: string,
    action: "submit-review" | "approve" | "request-changes" | "publish" | "unpublish" | "archive",
    note?: string
  ): Promise<ContentEntryAdminDetail> {
    const raw = await apiClient.post<unknown>(
      `${ADMIN_CONTENT}/${encodeURIComponent(id)}/${action}`,
      note ? { note } : {}
    );
    return unwrapApiData<ContentEntryAdminDetail>(raw);
  },

  async listRevisions(id: string): Promise<ContentRevisionItem[]> {
    const raw = await apiClient.get<unknown>(
      `${ADMIN_CONTENT}/${encodeURIComponent(id)}/revisions`
    );
    return unwrapApiData<ContentRevisionItem[]>(raw);
  },

  async restoreRevision(
    id: string,
    revisionNumber: number,
    changeSummary?: string
  ): Promise<ContentEntryAdminDetail> {
    const raw = await apiClient.post<unknown>(
      `${ADMIN_CONTENT}/${encodeURIComponent(id)}/restore-revision`,
      { revision_number: revisionNumber, change_summary: changeSummary }
    );
    return unwrapApiData<ContentEntryAdminDetail>(raw);
  },

  async reorderSections(id: string, sectionIds: string[]): Promise<ContentEntryAdminDetail> {
    const raw = await apiClient.put<unknown>(
      `${ADMIN_CONTENT}/${encodeURIComponent(id)}/sections/reorder`,
      { section_ids: sectionIds }
    );
    return unwrapApiData<ContentEntryAdminDetail>(raw);
  },

  async listTemplates(): Promise<ContentTemplateItem[]> {
    const raw = await apiClient.get<unknown>(`${ADMIN_CONTENT}/templates`);
    return unwrapApiData<ContentTemplateItem[]>(raw);
  },

  async createTemplate(payload: Record<string, unknown>): Promise<ContentTemplateItem> {
    const raw = await apiClient.post<unknown>(`${ADMIN_CONTENT}/templates`, payload);
    return unwrapApiData<ContentTemplateItem>(raw);
  },

  async listSectionPresets(): Promise<ContentSectionPresetItem[]> {
    const raw = await apiClient.get<unknown>(`${ADMIN_CONTENT}/section-presets`);
    return unwrapApiData<ContentSectionPresetItem[]>(raw);
  },

  async createSectionPreset(payload: Record<string, unknown>): Promise<ContentSectionPresetItem> {
    const raw = await apiClient.post<unknown>(`${ADMIN_CONTENT}/section-presets`, payload);
    return unwrapApiData<ContentSectionPresetItem>(raw);
  },
};
