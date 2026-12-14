"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { adminService } from "@/services/admin/admin.service";
import { ApiClientError } from "@/lib/api-client";
import type { AdminJobItem } from "@/types/admin";

interface JobFormProps {
  initial?: AdminJobItem;
}

export function JobForm({ initial }: JobFormProps) {
  const router = useRouter();
  const hiTrans = initial?.translations.find((t) => t.language === "hi");
  const enTrans = initial?.translations.find((t) => t.language === "en");

  const [slug, setSlug] = useState(initial?.slug ?? "");
  const [categoryCode, setCategoryCode] = useState(initial?.category_code ?? "SSC");
  const [jobStatus, setJobStatus] = useState(initial?.job_status ?? "UPCOMING");
  const [totalVacancies, setTotalVacancies] = useState(
    initial?.total_vacancies !== null && initial?.total_vacancies !== undefined
      ? String(initial.total_vacancies)
      : ""
  );
  const [employmentType, setEmploymentType] = useState(initial?.employment_type ?? "PERMANENT");
  const [qualification, setQualification] = useState(initial?.qualification ?? "");
  const [stateName, setStateName] = useState(initial?.state ?? "");
  const [applicationStart, setApplicationStart] = useState(initial?.application_start_date ?? "");
  const [applicationEnd, setApplicationEnd] = useState(initial?.application_end_date ?? "");
  const [examinationDate, setExaminationDate] = useState(initial?.examination_date ?? "");
  const [officialNotificationUrl, setOfficialNotificationUrl] = useState(
    initial?.official_notification_url ?? ""
  );
  const [applyOnlineUrl, setApplyOnlineUrl] = useState(initial?.apply_online_url ?? "");

  const [titleHi, setTitleHi] = useState(hiTrans?.title ?? "");
  const [summaryHi, setSummaryHi] = useState(hiTrans?.short_description ?? "");
  const [titleEn, setTitleEn] = useState(enTrans?.title ?? "");
  const [summaryEn, setSummaryEn] = useState(enTrans?.short_description ?? "");

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);

    const translations = [];
    if (titleHi.trim()) {
      translations.push({
        language: "hi",
        title: titleHi.trim(),
        short_description: summaryHi.trim() || null,
      });
    }
    if (titleEn.trim()) {
      translations.push({
        language: "en",
        title: titleEn.trim(),
        short_description: summaryEn.trim() || null,
      });
    }

    if (translations.length === 0) {
      setError("Provide at least one Hindi or English title.");
      setSaving(false);
      return;
    }

    const payload = {
      slug: slug.trim(),
      category_code: categoryCode,
      job_status: jobStatus,
      total_vacancies: totalVacancies ? Number(totalVacancies) : null,
      employment_type: employmentType || null,
      qualification: qualification.trim() || null,
      state: stateName.trim() || null,
      application_start_date: applicationStart || null,
      application_end_date: applicationEnd || null,
      examination_date: examinationDate || null,
      official_notification_url: officialNotificationUrl.trim() || null,
      apply_online_url: applyOnlineUrl.trim() || null,
      translations,
      fees: initial?.fees ?? [],
      vacancies: initial?.vacancies ?? [],
      documents: initial?.documents ?? [],
    };

    try {
      if (initial) {
        await adminService.updateJob(initial.id, payload);
      } else {
        await adminService.createJob(payload);
      }
      router.push("/admin/jobs");
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : "Failed to save job.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="max-w-4xl space-y-6">
      {error && (
        <div className="rounded-lg border border-rose-300 bg-rose-50 p-3 text-sm text-rose-800 dark:border-rose-800 dark:bg-rose-950/40 dark:text-rose-200">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900 sm:grid-cols-2">
        <div>
          <label className="block text-xs font-medium uppercase text-slate-500">Slug *</label>
          <input
            required
            value={slug}
            onChange={(e) => setSlug(e.target.value)}
            placeholder="ssc-cgl-2026-notification"
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
          />
        </div>
        <div>
          <label className="block text-xs font-medium uppercase text-slate-500">Category Code</label>
          <select
            value={categoryCode}
            onChange={(e) => setCategoryCode(e.target.value)}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
          >
            <option value="SSC">SSC</option>
            <option value="RAILWAY">RAILWAY</option>
            <option value="BANKING">BANKING</option>
            <option value="UPSC">UPSC</option>
            <option value="STATE_GOV">STATE_GOV</option>
            <option value="POLICE">POLICE</option>
            <option value="TEACHING">TEACHING</option>
            <option value="DEFENCE">DEFENCE</option>
            <option value="OTHER">OTHER</option>
          </select>
        </div>
        <div>
          <label className="block text-xs font-medium uppercase text-slate-500">Job Status</label>
          <select
            value={jobStatus}
            onChange={(e) => setJobStatus(e.target.value)}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
          >
            <option value="UPCOMING">UPCOMING</option>
            <option value="APPLICATION_OPEN">APPLICATION_OPEN</option>
            <option value="APPLICATION_CLOSED">APPLICATION_CLOSED</option>
            <option value="EXAM_SCHEDULED">EXAM_SCHEDULED</option>
            <option value="RESULT_DECLARED">RESULT_DECLARED</option>
            <option value="ARCHIVED">ARCHIVED</option>
          </select>
        </div>
        <div>
          <label className="block text-xs font-medium uppercase text-slate-500">
            Total Vacancies
          </label>
          <input
            type="number"
            min={0}
            value={totalVacancies}
            onChange={(e) => setTotalVacancies(e.target.value)}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
          />
        </div>
        <div>
          <label className="block text-xs font-medium uppercase text-slate-500">
            Employment Type
          </label>
          <input
            value={employmentType}
            onChange={(e) => setEmploymentType(e.target.value)}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
          />
        </div>
        <div>
          <label className="block text-xs font-medium uppercase text-slate-500">Qualification</label>
          <input
            value={qualification}
            onChange={(e) => setQualification(e.target.value)}
            placeholder="Graduate / 12th Pass"
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
          />
        </div>
        <div>
          <label className="block text-xs font-medium uppercase text-slate-500">State</label>
          <input
            value={stateName}
            onChange={(e) => setStateName(e.target.value)}
            placeholder="All India / Uttar Pradesh"
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
          />
        </div>
        <div>
          <label className="block text-xs font-medium uppercase text-slate-500">
            Application Start
          </label>
          <input
            type="date"
            value={applicationStart}
            onChange={(e) => setApplicationStart(e.target.value)}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
          />
        </div>
        <div>
          <label className="block text-xs font-medium uppercase text-slate-500">
            Application End
          </label>
          <input
            type="date"
            value={applicationEnd}
            onChange={(e) => setApplicationEnd(e.target.value)}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
          />
        </div>
        <div>
          <label className="block text-xs font-medium uppercase text-slate-500">
            Examination Date
          </label>
          <input
            type="date"
            value={examinationDate}
            onChange={(e) => setExaminationDate(e.target.value)}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
          />
        </div>
        <div>
          <label className="block text-xs font-medium uppercase text-slate-500">
            Official Notification URL
          </label>
          <input
            type="url"
            value={officialNotificationUrl}
            onChange={(e) => setOfficialNotificationUrl(e.target.value)}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
          />
        </div>
        <div>
          <label className="block text-xs font-medium uppercase text-slate-500">
            Apply Online URL
          </label>
          <input
            type="url"
            value={applyOnlineUrl}
            onChange={(e) => setApplyOnlineUrl(e.target.value)}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="space-y-3 rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <h2 className="text-sm font-semibold">Hindi Content (hi)</h2>
          <input
            value={titleHi}
            onChange={(e) => setTitleHi(e.target.value)}
            placeholder="भर्ती शीर्षक (हिंदी)"
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
          />
          <textarea
            rows={4}
            value={summaryHi}
            onChange={(e) => setSummaryHi(e.target.value)}
            placeholder="संक्षिप्त विवरण"
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
          />
        </div>

        <div className="space-y-3 rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <h2 className="text-sm font-semibold">English Content (en)</h2>
          <input
            value={titleEn}
            onChange={(e) => setTitleEn(e.target.value)}
            placeholder="Recruitment Title (English)"
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
          />
          <textarea
            rows={4}
            value={summaryEn}
            onChange={(e) => setSummaryEn(e.target.value)}
            placeholder="Short summary"
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
          />
        </div>
      </div>

      <div className="flex items-center gap-3">
        <button
          type="submit"
          disabled={saving}
          className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
        >
          {saving ? "Saving..." : initial ? "Update Job" : "Create Draft"}
        </button>
        <button
          type="button"
          onClick={() => router.push("/admin/jobs")}
          className="rounded-lg border border-slate-300 px-4 py-2.5 text-sm font-medium hover:bg-slate-100 dark:border-slate-700 dark:hover:bg-slate-800"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}
