"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowDown,
  ArrowUp,
  Copy,
  Eye,
  History,
  Plus,
  Save,
  Send,
  Trash2,
} from "lucide-react";
import { AdminShell } from "@/features/admin/admin-shell";
import { StatusBadge } from "@/features/admin/status-badge";
import { adminContentService, publicContentService } from "@/services/content.service";
import type {
  ContentEntryAdminDetail,
  ContentSectionDraft,
  ContentSectionPresetItem,
  ContentTemplateItem,
  ContentTypeCode,
  ContentTypeItem,
  SectionTypeCode,
} from "@/types/content";

const SECTION_TYPES: Array<{ value: SectionTypeCode; label: string }> = [
  { value: "rich_text", label: "Rich Text" },
  { value: "simple_text", label: "Simple Text" },
  { value: "table", label: "Table" },
  { value: "date_table", label: "Date Table" },
  { value: "fee_table", label: "Fee Table" },
  { value: "vacancy_table", label: "Vacancy Table" },
  { value: "qualification_table", label: "Qualification Table" },
  { value: "ordered_list", label: "Ordered List" },
  { value: "unordered_list", label: "Unordered List" },
  { value: "timeline", label: "Timeline" },
  { value: "important_links", label: "Important Links" },
  { value: "faq", label: "FAQ" },
  { value: "downloadable_file", label: "Downloadable File" },
  { value: "alert_notice", label: "Alert / Notice" },
  { value: "custom_structured", label: "Custom Structured Block" },
];

const APPLICATION_STATUSES = [
  "UPCOMING",
  "APPLICATION_STARTED",
  "APPLICATION_OPEN",
  "LAST_DATE_APPROACHING",
  "APPLICATION_CLOSED",
  "CORRECTION_WINDOW_OPEN",
  "EXAMINATION_SCHEDULED",
  "RESULT_DECLARED",
  "ARCHIVED",
];

function serializeSectionForApi(s: ContentSectionDraft, index: number) {
  return {
    section_key: s.sectionKey,
    section_type: s.sectionType,
    title_hi: s.titleHi,
    title_en: s.titleEn,
    is_enabled: s.isEnabled,
    sort_order: index,
    payload_hi: s.payloadHi,
    payload_en: s.payloadEn,
  };
}

export function ContentBuilderForm({
  mode,
  entryId,
}: {
  mode: "create" | "edit";
  entryId?: string;
}) {
  const router = useRouter();
  const [loading, setLoading] = useState(mode === "edit");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const [contentTypes, setContentTypes] = useState<ContentTypeItem[]>([]);
  const [templates, setTemplates] = useState<ContentTemplateItem[]>([]);
  const [presets, setPresets] = useState<ContentSectionPresetItem[]>([]);

  const [entry, setEntry] = useState<ContentEntryAdminDetail | null>(null);
  const [contentTypeCode, setContentTypeCode] = useState<ContentTypeCode>("recruitment");
  const [templateCode, setTemplateCode] = useState("");
  const [slug, setSlug] = useState("");
  const [categoryCode, setCategoryCode] = useState("OTHER");
  const [applicationStatus, setApplicationStatus] = useState("UPCOMING");
  const [advertisementNumber, setAdvertisementNumber] = useState("");
  const [postName, setPostName] = useState("");
  const [totalVacancies, setTotalVacancies] = useState("");
  const [qualificationCategory, setQualificationCategory] = useState("");
  const [employmentType, setEmploymentType] = useState("PERMANENT");
  const [jobLocation, setJobLocation] = useState("");
  const [applicationStartDate, setApplicationStartDate] = useState("");
  const [applicationEndDate, setApplicationEndDate] = useState("");
  const [examDate, setExamDate] = useState("");
  const [officialSourceUrl, setOfficialSourceUrl] = useState("");
  const [notificationNumber, setNotificationNumber] = useState("");
  const [verificationNotes, setVerificationNotes] = useState("");

  const [activeLang, setActiveLang] = useState<"hi" | "en">("hi");
  const [titleHi, setTitleHi] = useState("");
  const [titleEn, setTitleEn] = useState("");
  const [shortDescHi, setShortDescHi] = useState("");
  const [shortDescEn, setShortDescEn] = useState("");
  const [seoTitleHi, setSeoTitleHi] = useState("");
  const [seoTitleEn, setSeoTitleEn] = useState("");
  const [seoDescHi, setSeoDescHi] = useState("");
  const [seoDescEn, setSeoDescEn] = useState("");

  const [sections, setSections] = useState<ContentSectionDraft[]>([]);
  const [changeSummary, setChangeSummary] = useState("");

  useEffect(() => {
    void (async () => {
      try {
        const [types, tpls, prs] = await Promise.all([
          publicContentService.listContentTypes(),
          adminContentService.listTemplates(),
          adminContentService.listSectionPresets(),
        ]);
        setContentTypes(types);
        setTemplates(tpls);
        setPresets(prs);

        if (mode === "edit" && entryId) {
          const detail = await adminContentService.getContent(entryId);
          setEntry(detail);
          setContentTypeCode(detail.contentTypeCode);
          setSlug(detail.slug);
          setCategoryCode(detail.categoryCode);
          setApplicationStatus(detail.applicationStatus ?? "UPCOMING");
          setAdvertisementNumber(detail.advertisementNumber ?? "");
          setPostName(detail.postName ?? "");
          setTotalVacancies(detail.totalVacancies !== null ? String(detail.totalVacancies) : "");
          setQualificationCategory(detail.qualificationCategory ?? "");
          setEmploymentType(detail.employmentType ?? "PERMANENT");
          setJobLocation(detail.jobLocation ?? "");
          setApplicationStartDate(detail.applicationStartDate ?? "");
          setApplicationEndDate(detail.applicationEndDate ?? "");
          setExamDate(detail.examDate ?? "");
          setOfficialSourceUrl(detail.officialSourceUrl ?? "");
          setNotificationNumber(detail.notificationNumber ?? "");
          setVerificationNotes(detail.verificationNotes ?? "");

          const hi = detail.translations.find((t) => t.language === "hi");
          const en = detail.translations.find((t) => t.language === "en");
          setTitleHi(hi?.title ?? "");
          setTitleEn(en?.title ?? "");
          setShortDescHi(hi?.shortDescription ?? "");
          setShortDescEn(en?.shortDescription ?? "");
          setSeoTitleHi(hi?.seoTitle ?? "");
          setSeoTitleEn(en?.seoTitle ?? "");
          setSeoDescHi(hi?.seoDescription ?? "");
          setSeoDescEn(en?.seoDescription ?? "");
          setSections(detail.sections);
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to load builder data");
      } finally {
        setLoading(false);
      }
    })();
  }, [mode, entryId]);

  function applyTemplate(code: string) {
    setTemplateCode(code);
    const tpl = templates.find((t) => t.code === code);
    if (!tpl) return;
    setSections(
      tpl.defaultSections.map((s, idx) => ({
        sectionKey: s.sectionKey || `section_${idx}`,
        sectionType: s.sectionType || "rich_text",
        titleHi: s.titleHi || "अनुभाग",
        titleEn: s.titleEn || "Section",
        isEnabled: s.isEnabled ?? true,
        sortOrder: idx,
        payloadHi: s.payloadHi ?? {},
        payloadEn: s.payloadEn ?? {},
      }))
    );
  }

  function addBlankSection() {
    const idx = sections.length;
    setSections((prev) => [
      ...prev,
      {
        sectionKey: `custom_${idx + 1}`,
        sectionType: "rich_text",
        titleHi: `नया अनुभाग ${idx + 1}`,
        titleEn: `New Section ${idx + 1}`,
        isEnabled: true,
        sortOrder: idx,
        payloadHi: { text: "" },
        payloadEn: { text: "" },
      },
    ]);
  }

  function addFromPreset(presetCode: string) {
    const preset = presets.find((p) => p.code === presetCode);
    if (!preset) return;
    setSections((prev) => [
      ...prev,
      {
        sectionKey: `${preset.code}_${prev.length + 1}`,
        sectionType: preset.sectionType,
        titleHi: preset.titleHi,
        titleEn: preset.titleEn,
        isEnabled: true,
        sortOrder: prev.length,
        payloadHi: preset.defaultPayloadHi,
        payloadEn: preset.defaultPayloadEn,
      },
    ]);
  }

  function moveSection(index: number, delta: -1 | 1) {
    const target = index + delta;
    if (target < 0 || target >= sections.length) return;
    setSections((prev) => {
      const next = [...prev];
      const [moved] = next.splice(index, 1);
      if (moved) next.splice(target, 0, moved);
      return next.map((s, idx) => ({ ...s, sortOrder: idx }));
    });
  }

  function duplicateSection(index: number) {
    const src = sections[index];
    if (!src) return;
    setSections((prev) => [
      ...prev,
      {
        ...src,
        id: undefined,
        sectionKey: `${src.sectionKey}_copy_${prev.length + 1}`,
        titleEn: `${src.titleEn} (Copy)`,
        titleHi: `${src.titleHi} (प्रति)`,
        sortOrder: prev.length,
      },
    ]);
  }

  function removeSection(index: number) {
    setSections((prev) => prev.filter((_, idx) => idx !== index));
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setNotice(null);

    const translations = [
      ...(titleHi.trim()
        ? [
            {
              language: "hi",
              title: titleHi.trim(),
              short_description: shortDescHi.trim() || null,
              seo_title: seoTitleHi.trim() || null,
              seo_description: seoDescHi.trim() || null,
            },
          ]
        : []),
      ...(titleEn.trim()
        ? [
            {
              language: "en",
              title: titleEn.trim(),
              short_description: shortDescEn.trim() || null,
              seo_title: seoTitleEn.trim() || null,
              seo_description: seoDescEn.trim() || null,
            },
          ]
        : []),
    ];

    if (translations.length === 0) {
      setError("Provide at least a Hindi or English title.");
      setSaving(false);
      return;
    }

    const payload: Record<string, unknown> = {
      slug: slug.trim(),
      category_code: categoryCode,
      application_status: applicationStatus || null,
      advertisement_number: advertisementNumber.trim() || null,
      post_name: postName.trim() || null,
      total_vacancies: totalVacancies ? Number(totalVacancies) : null,
      qualification_category: qualificationCategory.trim() || null,
      employment_type: employmentType || null,
      job_location: jobLocation.trim() || null,
      application_start_date: applicationStartDate || null,
      application_end_date: applicationEndDate || null,
      exam_date: examDate || null,
      official_source_url: officialSourceUrl.trim() || null,
      notification_number: notificationNumber.trim() || null,
      verification_notes: verificationNotes.trim() || null,
      translations,
      sections: sections.map(serializeSectionForApi),
      change_summary: changeSummary.trim() || undefined,
    };

    try {
      if (mode === "create") {
        const created = await adminContentService.createContent({
          ...payload,
          content_type_code: contentTypeCode,
          template_code: templateCode || undefined,
        });
        router.push(`/admin/content/${created.id}/edit`);
      } else if (entryId) {
        const updated = await adminContentService.updateContent(entryId, {
          ...payload,
          expected_version: entry?.version,
        });
        setEntry(updated);
        setSections(updated.sections);
        setChangeSummary("");
        setNotice(`Saved version ${updated.version}`);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save content");
    } finally {
      setSaving(false);
    }
  }

  async function handleWorkflow(
    action: "submit-review" | "approve" | "publish" | "unpublish" | "archive"
  ) {
    if (!entryId) return;
    setSaving(true);
    setError(null);
    try {
      const updated = await adminContentService.workflowAction(entryId, action);
      setEntry(updated);
      setNotice(`Status updated to ${updated.publicationStatus}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Workflow transition failed");
    } finally {
      setSaving(false);
    }
  }

  const filteredTemplates = templates.filter((t) => t.contentTypeCode === contentTypeCode);

  return (
    <AdminShell
      title={mode === "create" ? "Create Dynamic Content" : "Edit Dynamic Content"}
      description="Universal page builder with bilingual content, dynamic sections, templates, and workflow."
      actions={
        entry ? (
          <div className="flex flex-wrap items-center gap-2">
            <StatusBadge status={entry.publicationStatus} />
            <Link
              href={`/admin/content/${entry.id}/preview`}
              className="inline-flex items-center gap-1.5 rounded-md border border-border px-3 py-1.5 text-xs font-medium hover:bg-muted"
            >
              <Eye className="h-3.5 w-3.5" />
              Preview
            </Link>
            <Link
              href={`/admin/content/revisions?id=${entry.id}`}
              className="inline-flex items-center gap-1.5 rounded-md border border-border px-3 py-1.5 text-xs font-medium hover:bg-muted"
            >
              <History className="h-3.5 w-3.5" />
              Revisions
            </Link>
          </div>
        ) : undefined
      }
    >
      {loading ? (
        <div className="py-12 text-center text-sm text-muted-foreground">Loading builder...</div>
      ) : (
        <form onSubmit={(e) => void handleSave(e)} className="space-y-6">
          {error ? (
            <div className="rounded-lg border border-destructive/40 bg-destructive/10 p-3 text-sm text-destructive">
              {error}
            </div>
          ) : null}
          {notice ? (
            <div className="rounded-lg border border-emerald-500/40 bg-emerald-500/10 p-3 text-sm text-emerald-700 dark:text-emerald-400">
              {notice}
            </div>
          ) : null}

          {/* Type, Template & Core Slug */}
          <div className="grid gap-4 rounded-xl border border-border bg-card p-5 sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <label className="mb-1 block text-xs font-medium text-muted-foreground">
                Content Type
              </label>
              <select
                disabled={mode === "edit"}
                value={contentTypeCode}
                onChange={(e) => setContentTypeCode(e.target.value as ContentTypeCode)}
                className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
              >
                {contentTypes.map((ct) => (
                  <option key={ct.code} value={ct.code}>
                    {ct.nameEn}
                  </option>
                ))}
              </select>
            </div>

            {mode === "create" ? (
              <div>
                <label className="mb-1 block text-xs font-medium text-muted-foreground">
                  Starting Template (Optional)
                </label>
                <select
                  value={templateCode}
                  onChange={(e) => applyTemplate(e.target.value)}
                  className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                >
                  <option value="">Blank (No Template)</option>
                  {filteredTemplates.map((tpl) => (
                    <option key={tpl.code} value={tpl.code}>
                      {tpl.nameEn}
                    </option>
                  ))}
                </select>
              </div>
            ) : null}

            <div>
              <label className="mb-1 block text-xs font-medium text-muted-foreground">
                URL Slug *
              </label>
              <input
                required
                value={slug}
                onChange={(e) => setSlug(e.target.value)}
                placeholder="up-police-si-2027"
                className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-muted-foreground">
                Category Code
              </label>
              <input
                value={categoryCode}
                onChange={(e) => setCategoryCode(e.target.value)}
                placeholder="SSC / POLICE / RAILWAY"
                className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-muted-foreground">
                Application Status
              </label>
              <select
                value={applicationStatus}
                onChange={(e) => setApplicationStatus(e.target.value)}
                className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
              >
                {APPLICATION_STATUSES.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-muted-foreground">
                Total Vacancies
              </label>
              <input
                type="number"
                value={totalVacancies}
                onChange={(e) => setTotalVacancies(e.target.value)}
                className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-muted-foreground">
                Advertisement / Notification No.
              </label>
              <input
                value={advertisementNumber}
                onChange={(e) => setAdvertisementNumber(e.target.value)}
                className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-muted-foreground">
                Official Source URL
              </label>
              <input
                type="url"
                value={officialSourceUrl}
                onChange={(e) => setOfficialSourceUrl(e.target.value)}
                placeholder="https://..."
                className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-muted-foreground">
                Application End Date
              </label>
              <input
                type="date"
                value={applicationEndDate}
                onChange={(e) => setApplicationEndDate(e.target.value)}
                className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
              />
            </div>
          </div>

          {/* Bilingual Content & SEO */}
          <div className="space-y-4 rounded-xl border border-border bg-card p-5">
            <div className="flex items-center justify-between border-b border-border pb-3">
              <h2 className="text-base font-semibold">Bilingual Metadata & SEO</h2>
              <div className="flex gap-1 rounded-md border border-border p-0.5">
                {(["hi", "en"] as const).map((lang) => (
                  <button
                    key={lang}
                    type="button"
                    onClick={() => setActiveLang(lang)}
                    className={`rounded px-3 py-1 text-xs font-medium ${
                      activeLang === lang
                        ? "bg-primary text-primary-foreground"
                        : "text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    {lang === "hi" ? "Hindi (HI)" : "English (EN)"}
                  </button>
                ))}
              </div>
            </div>

            {activeLang === "hi" ? (
              <div className="grid gap-3">
                <input
                  value={titleHi}
                  onChange={(e) => setTitleHi(e.target.value)}
                  placeholder="शीर्षक (हिन्दी)"
                  className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                />
                <textarea
                  rows={2}
                  value={shortDescHi}
                  onChange={(e) => setShortDescHi(e.target.value)}
                  placeholder="संक्षिप्त विवरण (हिन्दी)"
                  className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                />
                <div className="grid gap-3 sm:grid-cols-2">
                  <input
                    value={seoTitleHi}
                    onChange={(e) => setSeoTitleHi(e.target.value)}
                    placeholder="SEO Title (HI)"
                    className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                  />
                  <input
                    value={seoDescHi}
                    onChange={(e) => setSeoDescHi(e.target.value)}
                    placeholder="SEO Description (HI)"
                    className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                  />
                </div>
              </div>
            ) : (
              <div className="grid gap-3">
                <input
                  value={titleEn}
                  onChange={(e) => setTitleEn(e.target.value)}
                  placeholder="Title (English)"
                  className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                />
                <textarea
                  rows={2}
                  value={shortDescEn}
                  onChange={(e) => setShortDescEn(e.target.value)}
                  placeholder="Short Description (English)"
                  className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                />
                <div className="grid gap-3 sm:grid-cols-2">
                  <input
                    value={seoTitleEn}
                    onChange={(e) => setSeoTitleEn(e.target.value)}
                    placeholder="SEO Title (EN)"
                    className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                  />
                  <input
                    value={seoDescEn}
                    onChange={(e) => setSeoDescEn(e.target.value)}
                    placeholder="SEO Description (EN)"
                    className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                  />
                </div>
              </div>
            )}
          </div>

          {/* Dynamic Sections Builder */}
          <div className="space-y-4 rounded-xl border border-border bg-card p-5">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-3">
              <h2 className="text-base font-semibold">
                Dynamic Sections ({sections.length})
              </h2>
              <div className="flex flex-wrap items-center gap-2">
                {presets.length > 0 ? (
                  <select
                    defaultValue=""
                    onChange={(e) => {
                      if (e.target.value) {
                        addFromPreset(e.target.value);
                        e.target.value = "";
                      }
                    }}
                    className="rounded-md border border-input bg-background px-2.5 py-1.5 text-xs"
                  >
                    <option value="">+ Insert Preset...</option>
                    {presets.map((p) => (
                      <option key={p.code} value={p.code}>
                        {p.titleEn}
                      </option>
                    ))}
                  </select>
                ) : null}
                <button
                  type="button"
                  onClick={addBlankSection}
                  className="inline-flex items-center gap-1 rounded-md bg-primary px-3 py-1.5 text-xs font-medium text-primary-foreground"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Add Section
                </button>
              </div>
            </div>

            {sections.length === 0 ? (
              <p className="py-6 text-center text-sm text-muted-foreground">
                No sections yet. Select a template above or click Add Section.
              </p>
            ) : (
              <div className="space-y-3">
                {sections.map((sec, idx) => (
                  <div
                    key={`${sec.sectionKey}-${idx}`}
                    className="space-y-3 rounded-lg border border-border bg-muted/20 p-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="rounded bg-muted px-2 py-0.5 text-xs font-mono">
                          #{idx + 1}
                        </span>
                        <input
                          type="checkbox"
                          checked={sec.isEnabled}
                          onChange={(e) =>
                            setSections((prev) =>
                              prev.map((item, i) =>
                                i === idx ? { ...item, isEnabled: e.target.checked } : item
                              )
                            )
                          }
                        />
                        <span className="text-xs text-muted-foreground">Enabled</span>
                      </div>

                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => moveSection(idx, -1)}
                          disabled={idx === 0}
                          aria-label="Move section up"
                          className="rounded p-1 hover:bg-muted disabled:opacity-40"
                        >
                          <ArrowUp className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => moveSection(idx, 1)}
                          disabled={idx === sections.length - 1}
                          aria-label="Move section down"
                          className="rounded p-1 hover:bg-muted disabled:opacity-40"
                        >
                          <ArrowDown className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => duplicateSection(idx)}
                          aria-label="Duplicate section"
                          className="rounded p-1 hover:bg-muted"
                        >
                          <Copy className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => removeSection(idx)}
                          aria-label="Delete section"
                          className="rounded p-1 text-destructive hover:bg-destructive/10"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>

                    <div className="grid gap-3 sm:grid-cols-4">
                      <input
                        value={sec.sectionKey}
                        onChange={(e) =>
                          setSections((prev) =>
                            prev.map((item, i) =>
                              i === idx ? { ...item, sectionKey: e.target.value } : item
                            )
                          )
                        }
                        placeholder="section_key"
                        className="rounded-md border border-input bg-background px-2.5 py-1.5 text-xs"
                      />
                      <select
                        value={sec.sectionType}
                        onChange={(e) =>
                          setSections((prev) =>
                            prev.map((item, i) =>
                              i === idx
                                ? { ...item, sectionType: e.target.value as SectionTypeCode }
                                : item
                            )
                          )
                        }
                        className="rounded-md border border-input bg-background px-2.5 py-1.5 text-xs"
                      >
                        {SECTION_TYPES.map((st) => (
                          <option key={st.value} value={st.value}>
                            {st.label}
                          </option>
                        ))}
                      </select>
                      <input
                        value={sec.titleHi}
                        onChange={(e) =>
                          setSections((prev) =>
                            prev.map((item, i) =>
                              i === idx ? { ...item, titleHi: e.target.value } : item
                            )
                          )
                        }
                        placeholder="Title (HI)"
                        className="rounded-md border border-input bg-background px-2.5 py-1.5 text-xs"
                      />
                      <input
                        value={sec.titleEn}
                        onChange={(e) =>
                          setSections((prev) =>
                            prev.map((item, i) =>
                              i === idx ? { ...item, titleEn: e.target.value } : item
                            )
                          )
                        }
                        placeholder="Title (EN)"
                        className="rounded-md border border-input bg-background px-2.5 py-1.5 text-xs"
                      />
                    </div>

                    <div className="grid gap-3 sm:grid-cols-2">
                      <div>
                        <label className="mb-1 block text-[11px] font-medium text-muted-foreground">
                          Payload (HI) JSON
                        </label>
                        <textarea
                          rows={3}
                          defaultValue={JSON.stringify(sec.payloadHi, null, 2)}
                          onBlur={(e) => {
                            try {
                              const parsed = JSON.parse(e.target.value) as Record<string, unknown>;
                              setSections((prev) =>
                                prev.map((item, i) =>
                                  i === idx ? { ...item, payloadHi: parsed } : item
                                )
                              );
                            } catch {
                              // Keep existing payload if invalid JSON during typing
                            }
                          }}
                          className="w-full rounded-md border border-input bg-background p-2 font-mono text-xs"
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-[11px] font-medium text-muted-foreground">
                          Payload (EN) JSON
                        </label>
                        <textarea
                          rows={3}
                          defaultValue={JSON.stringify(sec.payloadEn, null, 2)}
                          onBlur={(e) => {
                            try {
                              const parsed = JSON.parse(e.target.value) as Record<string, unknown>;
                              setSections((prev) =>
                                prev.map((item, i) =>
                                  i === idx ? { ...item, payloadEn: parsed } : item
                                )
                              );
                            } catch {
                              // Keep existing payload if invalid JSON during typing
                            }
                          }}
                          className="w-full rounded-md border border-input bg-background p-2 font-mono text-xs"
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Save & Workflow Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-card p-4">
            <input
              value={changeSummary}
              onChange={(e) => setChangeSummary(e.target.value)}
              placeholder="Change summary for revision log..."
              className="min-w-[220px] flex-1 rounded-md border border-input bg-background px-3 py-2 text-sm"
            />
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-1.5 rounded-md bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground disabled:opacity-50"
              >
                <Save className="h-4 w-4" />
                {mode === "create" ? "Create Draft" : "Save Changes"}
              </button>
              {mode === "edit" && entry ? (
                <>
                  {entry.publicationStatus === "DRAFT" ? (
                    <button
                      type="button"
                      disabled={saving}
                      onClick={() => void handleWorkflow("submit-review")}
                      className="inline-flex items-center gap-1.5 rounded-md border border-border px-3 py-2 text-xs font-medium hover:bg-muted"
                    >
                      <Send className="h-3.5 w-3.5" />
                      Submit Review
                    </button>
                  ) : null}
                  {entry.publicationStatus === "IN_REVIEW" ? (
                    <button
                      type="button"
                      disabled={saving}
                      onClick={() => void handleWorkflow("approve")}
                      className="rounded-md bg-sky-600 px-3 py-2 text-xs font-medium text-white"
                    >
                      Approve
                    </button>
                  ) : null}
                  {entry.publicationStatus === "APPROVED" ||
                  entry.publicationStatus === "UNPUBLISHED" ? (
                    <button
                      type="button"
                      disabled={saving}
                      onClick={() => void handleWorkflow("publish")}
                      className="rounded-md bg-emerald-600 px-3 py-2 text-xs font-medium text-white"
                    >
                      Publish
                    </button>
                  ) : null}
                  {entry.publicationStatus === "PUBLISHED" ? (
                    <button
                      type="button"
                      disabled={saving}
                      onClick={() => void handleWorkflow("unpublish")}
                      className="rounded-md bg-amber-600 px-3 py-2 text-xs font-medium text-white"
                    >
                      Unpublish
                    </button>
                  ) : null}
                </>
              ) : null}
            </div>
          </div>
        </form>
      )}
    </AdminShell>
  );
}
