export interface ApiResponse<T> {
  data: T;
  meta?: Record<string, unknown> | null;
}

export type WorkflowAction =
  | "submit_review"
  | "approve"
  | "request_changes"
  | "publish"
  | "unpublish"
  | "archive";

export type PublicationStatus =
  | "DRAFT"
  | "IN_REVIEW"
  | "CHANGES_REQUESTED"
  | "APPROVED"
  | "PUBLISHED"
  | "UNPUBLISHED"
  | "ARCHIVED";

export interface AdminUserSummary {
  id: string;
  email: string;
  full_name: string;
  is_active: boolean;
  roles: string[];
  permissions: string[];
  last_login_at: string | null;
}

export interface AdminAuthResponse {
  user: AdminUserSummary;
  csrf_token: string;
}

export interface AuditLogItem {
  id: string;
  actor_user_id: string | null;
  actor_email: string | null;
  action: string;
  entity_type: string;
  entity_id: string | null;
  summary: string | null;
  before_data: Record<string, unknown> | null;
  after_data: Record<string, unknown> | null;
  ip_address: string | null;
  created_at: string;
}

export interface DashboardSummary {
  jobs_total: number;
  jobs_published: number;
  jobs_draft: number;
  jobs_in_review: number;
  jobs_deleted: number;
  results_total: number;
  results_published: number;
  admit_cards_total: number;
  admit_cards_published: number;
  answer_keys_total: number;
  answer_keys_published: number;
  categories_total: number;
  organizations_total: number;
  departments_total: number;
  recruitment_boards_total: number;
  media_total: number;
  pages_total: number;
  users_total: number;
  recent_audit_logs: AuditLogItem[];
}

export interface JobTranslationInput {
  language: "hi" | "en";
  title: string;
  short_description?: string | null;
  detailed_description?: string | null;
  seo_title?: string | null;
  seo_description?: string | null;
}

export interface JobFeeInput {
  category_name: string;
  amount: string | number;
  currency: string;
  is_waived?: boolean;
  payment_notes?: string | null;
}

export interface JobVacancyInput {
  post_name: string;
  category_name?: string | null;
  state?: string | null;
  vacancy_count: number;
}

export interface JobDocumentInput {
  document_type: string;
  title: string;
  storage_key?: string | null;
  external_url?: string | null;
  language?: string | null;
}

export interface AdminJobItem {
  id: string;
  slug: string;
  organization_id: string | null;
  department_id: string | null;
  recruitment_board_id: string | null;
  category_id: string | null;
  category_code: string;
  job_status: string;
  publication_status: PublicationStatus;
  total_vacancies: number | null;
  employment_type: string | null;
  qualification: string | null;
  state: string | null;
  application_start_date: string | null;
  application_end_date: string | null;
  notification_date: string | null;
  examination_date: string | null;
  minimum_age: number | null;
  maximum_age: number | null;
  official_notification_url: string | null;
  official_website_url: string | null;
  apply_online_url: string | null;
  published_at: string | null;
  deleted_at: string | null;
  created_at: string;
  updated_at: string;
  translations: JobTranslationInput[];
  fees: JobFeeInput[];
  vacancies: JobVacancyInput[];
  documents: JobDocumentInput[];
}

export interface ExamTranslationInput {
  language: "hi" | "en";
  title: string;
  description?: string | null;
  instructions?: string[] | null;
  seo_title?: string | null;
  seo_description?: string | null;
}

export interface AdminResultItem {
  id: string;
  slug: string;
  job_id: string | null;
  organization_id: string | null;
  category_code: string;
  examination_name: string;
  examination_year: number | null;
  examination_stage: string | null;
  result_type: string;
  result_status: string;
  publication_status: PublicationStatus;
  examination_date: string | null;
  result_url: string | null;
  official_website_url: string | null;
  published_at: string | null;
  created_at: string;
  updated_at: string;
  translations: ExamTranslationInput[];
}

export interface AdminAdmitCardItem {
  id: string;
  slug: string;
  job_id: string | null;
  organization_id: string | null;
  category_code: string;
  examination_name: string;
  examination_year: number | null;
  examination_stage: string | null;
  admit_card_status: string;
  publication_status: PublicationStatus;
  examination_date: string | null;
  release_date: string | null;
  download_url: string | null;
  official_website_url: string | null;
  published_at: string | null;
  created_at: string;
  updated_at: string;
  translations: ExamTranslationInput[];
}

export interface AdminAnswerKeyItem {
  id: string;
  slug: string;
  job_id: string | null;
  organization_id: string | null;
  category_code: string;
  examination_name: string;
  examination_year: number | null;
  examination_stage: string | null;
  answer_key_status: string;
  publication_status: PublicationStatus;
  examination_date: string | null;
  release_date: string | null;
  objection_deadline: string | null;
  answer_key_url: string | null;
  objection_url: string | null;
  official_website_url: string | null;
  published_at: string | null;
  created_at: string;
  updated_at: string;
  translations: ExamTranslationInput[];
}

export interface AdminCategoryItem {
  id: string;
  slug: string;
  category_type: string;
  parent_id: string | null;
  sort_order: number;
  is_active: boolean;
  translations: Array<{ language: "hi" | "en"; name: string; description?: string | null }>;
}

export interface AdminOrganizationItem {
  id: string;
  name: string;
  name_hi: string | null;
  slug: string;
  short_name: string | null;
  description: string | null;
  description_hi: string | null;
  website_url: string | null;
  logo_media_id: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface AdminDepartmentItem {
  id: string;
  organization_id: string | null;
  name: string;
  name_hi: string | null;
  slug: string;
  description: string | null;
  description_hi: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface AdminRecruitmentBoardItem {
  id: string;
  organization_id: string | null;
  name: string;
  slug: string;
  website_url: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface AdminMediaItem {
  id: string;
  object_key: string;
  original_filename: string;
  content_type: string;
  size_bytes: number;
  is_private: boolean;
  created_at: string;
}

export interface AdminPageItem {
  id: string;
  slug: string;
  title_hi: string;
  title_en: string;
  content_hi: string | null;
  content_en: string | null;
  publication_status: string;
  seo_title_hi: string | null;
  seo_title_en: string | null;
  seo_description_hi: string | null;
  seo_description_en: string | null;
  published_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface AdminMenuItemInput {
  label_hi: string;
  label_en: string;
  href: string;
  sort_order: number;
  is_active: boolean;
  open_in_new_tab: boolean;
}

export interface AdminMenuResponse {
  id: string;
  code: string;
  name: string;
  description: string | null;
  items: AdminMenuItemInput[];
  created_at: string;
  updated_at: string;
}

export interface AdminSeoItem {
  id: string;
  route_pattern: string;
  title_hi: string | null;
  title_en: string | null;
  description_hi: string | null;
  description_en: string | null;
  canonical_url: string | null;
  og_image_url: string | null;
  noindex: boolean;
  created_at: string;
  updated_at: string;
}

export interface AdminUserListItem {
  id: string;
  email: string;
  full_name: string;
  is_active: boolean;
  roles: string[];
  last_login_at: string | null;
  created_at: string;
}

export interface AdminRoleItem {
  id: string;
  name: string;
  description: string | null;
  is_system: boolean;
  permissions: string[];
}

export interface SystemSettingItem {
  id: string;
  key: string;
  value_json: unknown;
  description: string | null;
  is_public: boolean;
  updated_at: string;
}
