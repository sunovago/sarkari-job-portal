import { apiClient } from "@/lib/api-client";
import type {
  AdminAdmitCardItem,
  AdminAnswerKeyItem,
  AdminAuthResponse,
  AdminCategoryItem,
  AdminDepartmentItem,
  AdminJobItem,
  AdminMediaItem,
  AdminMenuItemInput,
  AdminMenuResponse,
  AdminOrganizationItem,
  AdminPageItem,
  AdminRecruitmentBoardItem,
  AdminResultItem,
  AdminRoleItem,
  AdminSeoItem,
  AdminUserListItem,
  AdminUserSummary,
  ApiResponse,
  AuditLogItem,
  DashboardSummary,
  SystemSettingItem,
  WorkflowAction,
} from "@/types/admin";

const PREFIX = "/api/v1/admin";

export const adminService = {
  // Auth
  login: (email: string, password: string) =>
    apiClient.post<ApiResponse<AdminAuthResponse>>(`${PREFIX}/auth/login`, {
      email,
      password,
    }),
  logout: () => apiClient.post<ApiResponse<{ logged_out: boolean }>>(`${PREFIX}/auth/logout`),
  refresh: () => apiClient.post<ApiResponse<AdminAuthResponse>>(`${PREFIX}/auth/refresh`),
  me: () => apiClient.get<ApiResponse<AdminUserSummary>>(`${PREFIX}/auth/me`),
  changePassword: (current_password: string, new_password: string) =>
    apiClient.post<ApiResponse<{ changed: boolean }>>(`${PREFIX}/auth/change-password`, {
      current_password,
      new_password,
    }),

  // Dashboard
  getDashboard: () => apiClient.get<ApiResponse<DashboardSummary>>(`${PREFIX}/dashboard`),

  // Jobs
  listJobs: (params?: { include_deleted?: boolean; publication_status?: string }) => {
    const query = new URLSearchParams();
    if (params?.include_deleted) query.set("include_deleted", "true");
    if (params?.publication_status) query.set("publication_status", params.publication_status);
    const qs = query.toString();
    return apiClient.get<ApiResponse<AdminJobItem[]>>(`${PREFIX}/jobs${qs ? `?${qs}` : ""}`);
  },
  getJob: (id: string) => apiClient.get<ApiResponse<AdminJobItem>>(`${PREFIX}/jobs/${id}`),
  createJob: (payload: Record<string, unknown>) =>
    apiClient.post<ApiResponse<AdminJobItem>>(`${PREFIX}/jobs`, payload),
  updateJob: (id: string, payload: Record<string, unknown>) =>
    apiClient.put<ApiResponse<AdminJobItem>>(`${PREFIX}/jobs/${id}`, payload),
  transitionJob: (id: string, action: WorkflowAction, note?: string) =>
    apiClient.post<ApiResponse<AdminJobItem>>(`${PREFIX}/jobs/${id}/workflow`, { action, note }),
  deleteJob: (id: string) =>
    apiClient.delete<ApiResponse<{ deleted: boolean }>>(`${PREFIX}/jobs/${id}`),
  restoreJob: (id: string) =>
    apiClient.post<ApiResponse<AdminJobItem>>(`${PREFIX}/jobs/${id}/restore`),

  // Results
  listResults: () => apiClient.get<ApiResponse<AdminResultItem[]>>(`${PREFIX}/results`),
  getResult: (id: string) => apiClient.get<ApiResponse<AdminResultItem>>(`${PREFIX}/results/${id}`),
  createResult: (payload: Record<string, unknown>) =>
    apiClient.post<ApiResponse<AdminResultItem>>(`${PREFIX}/results`, payload),
  updateResult: (id: string, payload: Record<string, unknown>) =>
    apiClient.put<ApiResponse<AdminResultItem>>(`${PREFIX}/results/${id}`, payload),
  transitionResult: (id: string, action: WorkflowAction, note?: string) =>
    apiClient.post<ApiResponse<AdminResultItem>>(`${PREFIX}/results/${id}/workflow`, {
      action,
      note,
    }),

  // Admit Cards
  listAdmitCards: () => apiClient.get<ApiResponse<AdminAdmitCardItem[]>>(`${PREFIX}/admit-cards`),
  getAdmitCard: (id: string) =>
    apiClient.get<ApiResponse<AdminAdmitCardItem>>(`${PREFIX}/admit-cards/${id}`),
  createAdmitCard: (payload: Record<string, unknown>) =>
    apiClient.post<ApiResponse<AdminAdmitCardItem>>(`${PREFIX}/admit-cards`, payload),
  updateAdmitCard: (id: string, payload: Record<string, unknown>) =>
    apiClient.put<ApiResponse<AdminAdmitCardItem>>(`${PREFIX}/admit-cards/${id}`, payload),
  transitionAdmitCard: (id: string, action: WorkflowAction, note?: string) =>
    apiClient.post<ApiResponse<AdminAdmitCardItem>>(`${PREFIX}/admit-cards/${id}/workflow`, {
      action,
      note,
    }),

  // Answer Keys
  listAnswerKeys: () => apiClient.get<ApiResponse<AdminAnswerKeyItem[]>>(`${PREFIX}/answer-keys`),
  getAnswerKey: (id: string) =>
    apiClient.get<ApiResponse<AdminAnswerKeyItem>>(`${PREFIX}/answer-keys/${id}`),
  createAnswerKey: (payload: Record<string, unknown>) =>
    apiClient.post<ApiResponse<AdminAnswerKeyItem>>(`${PREFIX}/answer-keys`, payload),
  updateAnswerKey: (id: string, payload: Record<string, unknown>) =>
    apiClient.put<ApiResponse<AdminAnswerKeyItem>>(`${PREFIX}/answer-keys/${id}`, payload),
  transitionAnswerKey: (id: string, action: WorkflowAction, note?: string) =>
    apiClient.post<ApiResponse<AdminAnswerKeyItem>>(`${PREFIX}/answer-keys/${id}/workflow`, {
      action,
      note,
    }),

  // Taxonomies
  listCategories: () => apiClient.get<ApiResponse<AdminCategoryItem[]>>(`${PREFIX}/categories`),
  createCategory: (payload: Record<string, unknown>) =>
    apiClient.post<ApiResponse<AdminCategoryItem>>(`${PREFIX}/categories`, payload),
  updateCategory: (id: string, payload: Record<string, unknown>) =>
    apiClient.put<ApiResponse<AdminCategoryItem>>(`${PREFIX}/categories/${id}`, payload),

  listOrganizations: () =>
    apiClient.get<ApiResponse<AdminOrganizationItem[]>>(`${PREFIX}/organizations`),
  createOrganization: (payload: Record<string, unknown>) =>
    apiClient.post<ApiResponse<AdminOrganizationItem>>(`${PREFIX}/organizations`, payload),
  updateOrganization: (id: string, payload: Record<string, unknown>) =>
    apiClient.put<ApiResponse<AdminOrganizationItem>>(`${PREFIX}/organizations/${id}`, payload),

  listDepartments: () =>
    apiClient.get<ApiResponse<AdminDepartmentItem[]>>(`${PREFIX}/departments`),
  createDepartment: (payload: Record<string, unknown>) =>
    apiClient.post<ApiResponse<AdminDepartmentItem>>(`${PREFIX}/departments`, payload),
  updateDepartment: (id: string, payload: Record<string, unknown>) =>
    apiClient.put<ApiResponse<AdminDepartmentItem>>(`${PREFIX}/departments/${id}`, payload),

  listRecruitmentBoards: () =>
    apiClient.get<ApiResponse<AdminRecruitmentBoardItem[]>>(`${PREFIX}/recruitment-boards`),
  createRecruitmentBoard: (payload: Record<string, unknown>) =>
    apiClient.post<ApiResponse<AdminRecruitmentBoardItem>>(
      `${PREFIX}/recruitment-boards`,
      payload
    ),
  updateRecruitmentBoard: (id: string, payload: Record<string, unknown>) =>
    apiClient.put<ApiResponse<AdminRecruitmentBoardItem>>(
      `${PREFIX}/recruitment-boards/${id}`,
      payload
    ),

  // Media
  listMedia: () => apiClient.get<ApiResponse<AdminMediaItem[]>>(`${PREFIX}/media`),
  uploadMedia: (file: File, isPrivate = true) => {
    const formData = new FormData();
    formData.append("file", file);
    formData.append("is_private", String(isPrivate));
    return apiClient.postForm<ApiResponse<AdminMediaItem>>(`${PREFIX}/media/upload`, formData);
  },
  deleteMedia: (id: string) =>
    apiClient.delete<ApiResponse<{ deleted: boolean }>>(`${PREFIX}/media/${id}`),

  // CMS
  listPages: () => apiClient.get<ApiResponse<AdminPageItem[]>>(`${PREFIX}/pages`),
  createPage: (payload: Record<string, unknown>) =>
    apiClient.post<ApiResponse<AdminPageItem>>(`${PREFIX}/pages`, payload),
  updatePage: (id: string, payload: Record<string, unknown>) =>
    apiClient.put<ApiResponse<AdminPageItem>>(`${PREFIX}/pages/${id}`, payload),

  listMenus: () => apiClient.get<ApiResponse<AdminMenuResponse[]>>(`${PREFIX}/menus`),
  upsertMenu: (code: string, name: string, items: AdminMenuItemInput[], description?: string) =>
    apiClient.put<ApiResponse<AdminMenuResponse>>(`${PREFIX}/menus/${code}`, {
      code,
      name,
      description,
      items,
    }),

  listSeo: () => apiClient.get<ApiResponse<AdminSeoItem[]>>(`${PREFIX}/seo`),
  upsertSeo: (payload: Record<string, unknown>) =>
    apiClient.post<ApiResponse<AdminSeoItem>>(`${PREFIX}/seo`, payload),

  // Users, Roles, Audit, Settings
  listUsers: () => apiClient.get<ApiResponse<AdminUserListItem[]>>(`${PREFIX}/users`),
  createUser: (payload: Record<string, unknown>) =>
    apiClient.post<ApiResponse<AdminUserListItem>>(`${PREFIX}/users`, payload),
  updateUser: (id: string, payload: Record<string, unknown>) =>
    apiClient.patch<ApiResponse<AdminUserListItem>>(`${PREFIX}/users/${id}`, payload),

  listRoles: () => apiClient.get<ApiResponse<AdminRoleItem[]>>(`${PREFIX}/roles`),
  updateRole: (id: string, payload: { description?: string; permissions: string[] }) =>
    apiClient.put<ApiResponse<AdminRoleItem>>(`${PREFIX}/roles/${id}`, payload),

  listAuditLogs: (params?: { entity_type?: string; action?: string }) => {
    const query = new URLSearchParams();
    if (params?.entity_type) query.set("entity_type", params.entity_type);
    if (params?.action) query.set("action", params.action);
    const qs = query.toString();
    return apiClient.get<ApiResponse<AuditLogItem[]>>(
      `${PREFIX}/audit-logs${qs ? `?${qs}` : ""}`
    );
  },

  listSettings: () => apiClient.get<ApiResponse<SystemSettingItem[]>>(`${PREFIX}/settings`),
  upsertSetting: (key: string, value_json: unknown, description?: string, is_public = false) =>
    apiClient.put<ApiResponse<SystemSettingItem>>(`${PREFIX}/settings/${key}`, {
      key,
      value_json,
      description,
      is_public,
    }),
};
