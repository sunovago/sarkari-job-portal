export interface HealthCheckComponent {
  status: "healthy" | "unhealthy" | "degraded";
  latency_ms?: number | null;
  detail?: string | null;
}

export interface HealthResponse {
  status: "ok" | "degraded" | "error";
  service: string;
  version: string;
  timestamp: string;
  checks?: Record<string, HealthCheckComponent>;
}

export interface SystemInfoResponse {
  app_name: string;
  version: string;
  environment: string;
  default_locale: string;
  supported_locales: string[];
  api_prefix: string;
}

export interface ApiErrorDetail {
  code: string;
  message: string;
  request_id?: string | null;
}

export type RecruitmentStatus = "active" | "upcoming" | "closing_soon" | "closed";

export interface JobSummary {
  id: string;
  slug: string;
  title: string;
  department: string;
  vacancyCount: number | null;
  applicationStartDate: string | null;
  lastDate: string | null;
  publishedAt: string;
  status: RecruitmentStatus;
  href: string;
}

export type JobStatus =
  | "UPCOMING"
  | "APPLICATION_OPEN"
  | "APPLICATION_CLOSED"
  | "EXAM_SCHEDULED"
  | "RESULT_DECLARED"
  | "ARCHIVED";

export type JobCategory =
  | "SSC"
  | "RAILWAY"
  | "BANKING"
  | "UPSC"
  | "STATE_GOVT"
  | "POLICE"
  | "TEACHING"
  | "DEFENCE"
  | "OTHER";

export type EmploymentType =
  | "PERMANENT"
  | "CONTRACT"
  | "APPRENTICE"
  | "DEPUTATION"
  | "OTHER";

export type JobSortBy = "last_updated" | "application_end_date" | "application_start_date" | "title";
export type SortOrder = "asc" | "desc";

export interface JobListingItem {
  id: string;
  slug: string;
  title: string;
  department: string | null;
  organization: string | null;
  recruitmentBoard: string | null;
  category: JobCategory;
  qualification: string | null;
  location: string | null;
  employmentType: EmploymentType | null;
  totalVacancies: number | null;
  applicationStartDate: string | null;
  applicationEndDate: string | null;
  lastUpdated: string | null;
  publishedAt: string | null;
  status: JobStatus;
  shortDescription: string | null;
  language: "hi" | "en";
}

export interface JobFeeItem {
  category: string;
  amount: string;
  isWaived?: boolean;
  notes?: string | null;
}

export interface JobVacancyRow {
  label: string;
  total: number | null;
  general?: number | null;
  obc?: number | null;
  ews?: number | null;
  sc?: number | null;
  st?: number | null;
  pwd?: number | null;
  female?: number | null;
}

export interface JobSelectionStage {
  order: number;
  name: string;
  description?: string | null;
}

export interface JobExamPatternRow {
  stage: string;
  subject: string;
  questions: number | null;
  maxMarks: number | null;
  duration: string | null;
  negativeMarking: string | null;
  notes?: string | null;
}

export interface JobSyllabusSection {
  subject: string;
  topics: string[];
  subtopics?: string[];
}

export interface JobImportantLink {
  label: string;
  url: string;
  type: "notification" | "apply" | "website" | "syllabus" | "other";
}

export interface JobDetail extends JobListingItem {
  fee: string | null;
  feeBreakdown?: JobFeeItem[];
  feePaymentModes?: string[];
  minimumAge: number | null;
  maximumAge: number | null;
  ageCalculationDate?: string | null;
  ageRelaxation: string | null;
  ageRelaxationNotes?: string[];
  notificationDate: string | null;
  feePaymentLastDate?: string | null;
  correctionWindow?: string | null;
  admitCardDate?: string | null;
  examDate: string | null;
  vacancyDetails?: JobVacancyRow[];
  eligibility?: {
    educationalQualification?: string | null;
    requiredDegree?: string | null;
    subjectRequirements?: string | null;
    technicalQualification?: string | null;
    experience?: string | null;
    nationality?: string | null;
    otherConditions?: string[];
  };
  selectionProcess?: JobSelectionStage[];
  examPattern?: JobExamPatternRow[];
  syllabus?: JobSyllabusSection[];
  syllabusDocumentUrl?: string | null;
  requiredDocuments?: string[];
  importantInstructions?: string[];
  officialNotificationUrl: string | null;
  officialWebsiteUrl: string | null;
  applyOnlineUrl: string | null;
  additionalLinks?: JobImportantLink[];
  seoTitle: string | null;
  seoDescription: string | null;
}

export interface JobListQuery {
  page?: number;
  limit?: number;
  search?: string;
  category?: string;
  qualification?: string;
  state?: string;
  department?: string;
  status?: string;
  employment_type?: string;
  sort_by?: JobSortBy;
  sort_order?: SortOrder;
  language?: "hi" | "en";
}

export interface PaginatedJobsResponse {
  items: JobListingItem[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface ResultSummary {
  id: string;
  slug: string;
  examName: string;
  department: string;
  publishedAt: string;
  status: "declared" | "updated" | "revised";
  href: string;
}

export interface AdmitCardSummary {
  id: string;
  slug: string;
  examName: string;
  issuingAuthority: string;
  examDate: string | null;
  publishedAt: string;
  downloadHref: string;
}

export interface AnswerKeySummary {
  id: string;
  slug: string;
  examName: string;
  answerKeyType: "provisional" | "final";
  publishedAt: string;
  officialHref: string;
}

export interface ImportantNoticeSummary {
  id: string;
  title: string;
  category: "exam_update" | "recruitment_notice" | "announcement" | "official_info";
  publishedAt: string;
  href: string;
}

export interface SearchResultItem {
  id: string;
  title: string;
  type: "job" | "result" | "admit_card" | "answer_key";
  department: string;
  publishedAt: string;
  href: string;
}

export interface SearchResponse {
  query: string;
  total: number;
  items: SearchResultItem[];
}

export interface CommonDocument {
  id: string;
  title: string;
  documentType: string;
  url: string;
  language?: "hi" | "en" | "bilingual" | null;
  publishedAt?: string | null;
  fileFormat?: string | null;
  fileSize?: string | null;
}

export interface RelatedExaminationRef {
  slug: string;
  title: string;
  module: "job" | "result" | "admit_card" | "answer_key";
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export type ExamSortBy = "published_at" | "title";

export interface ExamListQuery {
  page?: number;
  limit?: number;
  search?: string;
  organization?: string;
  category?: string;
  state?: string;
  year?: string;
  status?: string;
  type?: string;
  sort_by?: ExamSortBy;
  sort_order?: SortOrder;
  language?: "hi" | "en";
}

export type ResultType =
  | "WRITTEN_RESULT"
  | "PRELIMINARY_RESULT"
  | "MAINS_RESULT"
  | "FINAL_RESULT"
  | "MERIT_LIST"
  | "CUTOFF_MARKS"
  | "SCORE_CARD"
  | "DV_LIST"
  | "SELECTION_LIST";

export type ResultStatus = "UPCOMING" | "DECLARED" | "UPDATED" | "REVISED" | "ARCHIVED";

export interface ResultCutoffRow {
  category: string;
  cutoffMarks: string;
  stage?: string | null;
  notes?: string | null;
}

export interface ResultItem {
  id: string;
  slug: string;
  title: string;
  organization: string | null;
  recruitmentBoard: string | null;
  examinationName: string;
  examinationYear: number | null;
  examinationStage: string | null;
  category: JobCategory;
  resultType: ResultType;
  resultStatus: ResultStatus;
  examinationDate: string | null;
  publishedAt: string | null;
  lastUpdated: string | null;
  resultUrl: string | null;
  language: "hi" | "en";
}

export interface ResultDetail extends ResultItem {
  meritListUrl: string | null;
  cutoffUrl: string | null;
  scoreCardUrl: string | null;
  officialWebsiteUrl: string | null;
  officialNotificationUrl: string | null;
  shortDescription: string | null;
  scoreCardDate: string | null;
  documentVerificationDate: string | null;
  accessInstructions: string[];
  importantInstructions: string[];
  documents: CommonDocument[];
  categoryWiseCutoff: ResultCutoffRow[];
  relatedAdmitCard: RelatedExaminationRef | null;
  relatedAnswerKey: RelatedExaminationRef | null;
  relatedJob: RelatedExaminationRef | null;
  seoTitle: string | null;
  seoDescription: string | null;
}

export type AdmitCardStatus =
  | "UPCOMING"
  | "RELEASED"
  | "DOWNLOAD_AVAILABLE"
  | "EXAM_COMPLETED"
  | "ARCHIVED";

export interface AdmitCardItemData {
  id: string;
  slug: string;
  title: string;
  organization: string | null;
  recruitmentBoard: string | null;
  examinationName: string;
  examinationYear: number | null;
  examinationStage: string | null;
  category: JobCategory;
  releaseDate: string | null;
  examinationDate: string | null;
  admitCardStatus: AdmitCardStatus;
  downloadUrl: string | null;
  language: "hi" | "en";
}

export interface AdmitCardDetail extends AdmitCardItemData {
  applicationDate: string | null;
  reportingTime: string | null;
  shiftDetails: string | null;
  examCityUrl: string | null;
  officialNotificationUrl: string | null;
  officialWebsiteUrl: string | null;
  requiredLoginFields: string[];
  printedDetailsChecklist: string[];
  instructions: string[];
  shortDescription: string | null;
  relatedResult: RelatedExaminationRef | null;
  relatedAnswerKey: RelatedExaminationRef | null;
  relatedJob: RelatedExaminationRef | null;
  seoTitle: string | null;
  seoDescription: string | null;
}

export type AnswerKeyType =
  | "PROVISIONAL"
  | "FINAL"
  | "MASTER_QUESTION_PAPER"
  | "QUESTION_PAPER_WITH_KEY"
  | "RESPONSE_SHEET"
  | "REVISED";

export type AnswerKeyStatus =
  | "UPCOMING"
  | "PROVISIONAL_RELEASED"
  | "OBJECTION_WINDOW_OPEN"
  | "FINAL_RELEASED"
  | "ARCHIVED";

export interface AnswerKeyItemData {
  id: string;
  slug: string;
  title: string;
  organization: string | null;
  examinationName: string;
  examinationYear: number | null;
  examinationStage: string | null;
  category: JobCategory;
  answerKeyType: AnswerKeyType;
  answerKeyStatus: AnswerKeyStatus;
  publishedAt: string | null;
  objectionEndDate: string | null;
  downloadUrl: string | null;
  language: "hi" | "en";
}

export interface AnswerKeyDetail extends AnswerKeyItemData {
  examinationDate: string | null;
  provisionalReleaseDate: string | null;
  objectionStartDate: string | null;
  finalReleaseDate: string | null;
  availablePaperSets: string[];
  answerKeyDocuments: CommonDocument[];
  questionPaperDocuments: CommonDocument[];
  responseSheetUrl: string | null;
  objectionUrl: string | null;
  objectionFee: string | null;
  objectionInstructions: string[];
  objectionRequiredDocuments: string[];
  officialWebsiteUrl: string | null;
  instructions: string[];
  shortDescription: string | null;
  relatedResult: RelatedExaminationRef | null;
  relatedAdmitCard: RelatedExaminationRef | null;
  relatedJob: RelatedExaminationRef | null;
  seoTitle: string | null;
  seoDescription: string | null;
}

export type CategoryType =
  | "QUALIFICATION"
  | "STATE"
  | "DEPARTMENT"
  | "EXAMINATION"
  | "EMPLOYMENT_TYPE"
  | "ORGANIZATION"
  | "EXAM_BOARD";

export interface CategoryItem {
  id: string;
  slug: string;
  name: string;
  localizedName: {
    hi: string;
    en: string;
  };
  description: string;
  localizedDescription: {
    hi: string;
    en: string;
  };
  type: CategoryType;
  parentId: string | null;
  icon: string;
  displayOrder: number;
  isFeatured: boolean;
  seoTitle?: {
    hi: string;
    en: string;
  };
  seoDescription?: {
    hi: string;
    en: string;
  };
  isActive: boolean;
}

export type SearchContentType = "all" | "jobs" | "results" | "admit_cards" | "answer_keys";

export type GlobalSearchSortBy = "relevance" | "published_newest" | "published_oldest" | "title";

export interface GlobalSearchQuery {
  q?: string;
  type?: SearchContentType;
  qualification?: string;
  state?: string;
  department?: string;
  organization?: string;
  examination_category?: string;
  employment_type?: string;
  year?: string;
  status?: string;
  sort_by?: GlobalSearchSortBy;
  sort_order?: SortOrder;
  page?: number;
  limit?: number;
  language?: "hi" | "en";
}

export interface GlobalSearchResponse {
  query: string;
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  jobs: JobListingItem[];
  results: ResultItem[];
  admitCards: AdmitCardItemData[];
  answerKeys: AnswerKeyItemData[];
}

export interface CategoryContentResponse {
  categorySlug: string;
  jobs: JobListingItem[];
  results: ResultItem[];
  admitCards: AdmitCardItemData[];
  answerKeys: AnswerKeyItemData[];
}
