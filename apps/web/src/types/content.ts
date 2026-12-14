import type { Locale } from "@sarkari/shared";

export type ContentTypeCode =
  | "recruitment"
  | "result"
  | "admit_card"
  | "answer_key"
  | "syllabus"
  | "admission"
  | "scholarship"
  | "exam_notification"
  | "general_information";

export type SectionTypeCode =
  | "rich_text"
  | "simple_text"
  | "table"
  | "ordered_list"
  | "unordered_list"
  | "timeline"
  | "date_table"
  | "fee_table"
  | "vacancy_table"
  | "qualification_table"
  | "important_links"
  | "faq"
  | "downloadable_file"
  | "alert_notice"
  | "custom_structured";

export interface ContentTypeItem {
  id: string;
  code: ContentTypeCode;
  slug: string;
  nameHi: string;
  nameEn: string;
  descriptionHi: string | null;
  descriptionEn: string | null;
  routePrefix: string;
  isActive: boolean;
  displayOrder: number;
}

export interface ContentSectionDraft {
  id?: string;
  sectionKey: string;
  sectionType: SectionTypeCode;
  titleHi: string;
  titleEn: string;
  isEnabled: boolean;
  sortOrder: number;
  payloadHi: Record<string, unknown>;
  payloadEn: Record<string, unknown>;
}

export interface ContentTemplateItem {
  id: string;
  code: string;
  contentTypeCode: ContentTypeCode;
  nameHi: string;
  nameEn: string;
  descriptionHi: string | null;
  descriptionEn: string | null;
  defaultSections: ContentSectionDraft[];
  isSystem: boolean;
  isActive: boolean;
}

export interface ContentSectionPresetItem {
  id: string;
  code: string;
  sectionType: SectionTypeCode;
  titleHi: string;
  titleEn: string;
  defaultPayloadHi: Record<string, unknown>;
  defaultPayloadEn: Record<string, unknown>;
  isActive: boolean;
}

export interface ContentSectionPublic {
  id: string;
  sectionKey: string;
  sectionType: SectionTypeCode;
  title: string;
  sortOrder: number;
  payload: Record<string, unknown>;
}

export interface ContentRelatedPublicItem {
  id: string;
  slug: string;
  contentTypeCode: ContentTypeCode;
  routePrefix: string;
  title: string;
  relationType: string;
  publishedAt: string | null;
}

export interface ContentEntryPublicListItem {
  id: string;
  slug: string;
  contentTypeCode: ContentTypeCode;
  routePrefix: string;
  title: string;
  shortDescription: string | null;
  categoryCode: string;
  department: string | null;
  organization: string | null;
  recruitmentBoard: string | null;
  applicationStatus: string | null;
  advertisementNumber: string | null;
  postName: string | null;
  totalVacancies: number | null;
  qualificationCategory: string | null;
  employmentType: string | null;
  jobLocation: string | null;
  applicationStartDate: string | null;
  applicationEndDate: string | null;
  examDate: string | null;
  resultDate: string | null;
  publishedAt: string | null;
  updatedAt: string;
  language: Locale;
}

export interface ContentEntryPublicDetail extends ContentEntryPublicListItem {
  summary: string | null;
  notificationDate: string | null;
  officialSourceUrl: string | null;
  notificationNumber: string | null;
  lastVerifiedAt: string | null;
  verificationNotes: string | null;
  correctionHistory: Array<Record<string, unknown>>;
  structuredData: Record<string, unknown>;
  seoTitle: string | null;
  seoDescription: string | null;
  availableLanguages: Locale[];
  isFallbackLanguage: boolean;
  sections: ContentSectionPublic[];
  related: ContentRelatedPublicItem[];
}

export interface ContentSlugResolveResponse {
  resolved: boolean;
  redirectToSlug: string | null;
  content: ContentEntryPublicDetail | null;
}

export interface ContentTranslationItem {
  id: string;
  language: Locale;
  title: string;
  shortDescription: string | null;
  summary: string | null;
  localizedSlug: string | null;
  seoTitle: string | null;
  seoDescription: string | null;
  isVerified: boolean;
  isPublished: boolean;
  completenessScore: number;
}

export interface ContentEntryAdminListItem {
  id: string;
  slug: string;
  contentTypeCode: ContentTypeCode;
  publicationStatus: string;
  version: number;
  categoryCode: string;
  applicationStatus: string | null;
  totalVacancies: number | null;
  publishedAt: string | null;
  scheduledPublishAt: string | null;
  updatedAt: string;
  deletedAt: string | null;
  titleHi: string | null;
  titleEn: string | null;
}

export interface ContentEntryAdminDetail extends ContentEntryAdminListItem {
  templateId: string | null;
  organizationId: string | null;
  departmentId: string | null;
  recruitmentBoardId: string | null;
  categoryId: string | null;
  advertisementNumber: string | null;
  postName: string | null;
  qualificationCategory: string | null;
  employmentType: string | null;
  jobLocation: string | null;
  notificationDate: string | null;
  applicationStartDate: string | null;
  applicationEndDate: string | null;
  examDate: string | null;
  resultDate: string | null;
  officialSourceUrl: string | null;
  notificationNumber: string | null;
  lastVerifiedAt: string | null;
  verificationNotes: string | null;
  correctionHistory: Array<Record<string, unknown>>;
  structuredData: Record<string, unknown>;
  reviewNote: string | null;
  approvedAt: string | null;
  translations: ContentTranslationItem[];
  sections: ContentSectionDraft[];
}

export interface ContentRevisionItem {
  id: string;
  revisionNumber: number;
  versionAtRevision: number;
  publicationStatus: string;
  changeSummary: string | null;
  snapshot: Record<string, unknown>;
  createdByUserId: string | null;
  createdAt: string;
}

export interface ContentDashboardStats {
  total: number;
  published: number;
  draft: number;
  inReview: number;
  scheduled: number;
  archived: number;
  recentlyUpdated: ContentEntryAdminListItem[];
}
