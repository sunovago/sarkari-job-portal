"use client";

import React, { useEffect, useState } from "react";
import { AdminShell } from "@/features/admin/admin-shell";
import { useAdminAuth } from "@/features/admin/admin-context";
import { adminAdsService } from "@/services/ads.service";

export default function AdminAdSettingsPage() {
  const { hasPermission } = useAdminAuth();
  const [adsenseEnabled, setAdsenseEnabled] = useState(false);
  const [publisherId, setPublisherId] = useState("");
  const [scriptMode, setScriptMode] = useState<"CONSENT_REQUIRED" | "DISABLED">(
    "CONSENT_REQUIRED"
  );

  const [consentRequired, setConsentRequired] = useState(true);
  const [privacyUrl, setPrivacyUrl] = useState("/hi/privacy-policy");
  const [cookieUrl, setCookieUrl] = useState("/hi/cookie-policy");
  const [disallowedPages, setDisallowedPages] = useState("SEARCH");

  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    adminAdsService
      .listSettings()
      .then((res) => {
        const adsense = res.data.find((s) => s.provider_code === "google_adsense");
        if (adsense) {
          setAdsenseEnabled(adsense.is_enabled);
          setPublisherId(adsense.publisher_id ?? "");
          setScriptMode(adsense.script_loading_mode);
        }
        const consent = res.data.find((s) => s.provider_code === "consent_policy");
        if (consent && consent.config_json) {
          setConsentRequired(Boolean(consent.config_json.consent_required ?? true));
          setPrivacyUrl(String(consent.config_json.privacy_policy_url ?? "/hi/privacy-policy"));
          setCookieUrl(String(consent.config_json.cookie_policy_url ?? "/hi/cookie-policy"));
          const dis = consent.config_json.disallowed_page_types;
          if (Array.isArray(dis)) setDisallowedPages(dis.join(", "));
        }
      })
      .catch((err) => setError(err instanceof Error ? err.message : "Failed to load settings."));
  }, []);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setStatusMsg(null);
    setError(null);
    try {
      await adminAdsService.upsertSetting("google_adsense", {
        is_enabled: adsenseEnabled,
        publisher_id: publisherId.trim() || null,
        script_loading_mode: scriptMode,
      });
      await adminAdsService.upsertSetting("consent_policy", {
        is_enabled: true,
        script_loading_mode: scriptMode,
        config_json: {
          consent_required: consentRequired,
          privacy_policy_url: privacyUrl.trim(),
          cookie_policy_url: cookieUrl.trim(),
          disallowed_page_types: disallowedPages
            .split(",")
            .map((s) => s.trim())
            .filter(Boolean),
        },
      });
      setStatusMsg("Ad provider & consent settings saved.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save settings.");
    }
  }

  return (
    <AdminShell title="Ad Network & Consent Settings">
      <form onSubmit={handleSave} className="max-w-2xl space-y-6">
        {statusMsg && (
          <div className="rounded-lg border border-emerald-300 bg-emerald-50 p-3 text-sm text-emerald-800">
            {statusMsg}
          </div>
        )}
        {error && (
          <div className="rounded-lg border border-rose-300 bg-rose-50 p-3 text-sm text-rose-800">
            {error}
          </div>
        )}

        <div className="space-y-4 rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <h2 className="text-base font-semibold">Google AdSense Integration</h2>
          <label className="inline-flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={adsenseEnabled}
              onChange={(e) => setAdsenseEnabled(e.target.checked)}
            />
            <span>Enable Google AdSense</span>
          </label>
          <div>
            <label className="block text-xs font-medium uppercase text-slate-500">
              Publisher ID (ca-pub-...)
            </label>
            <input
              value={publisherId}
              onChange={(e) => setPublisherId(e.target.value)}
              placeholder="ca-pub-0000000000000000"
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
            />
          </div>
          <div>
            <label className="block text-xs font-medium uppercase text-slate-500">
              Script Loading Mode
            </label>
            <select
              value={scriptMode}
              onChange={(e) => setScriptMode(e.target.value as "CONSENT_REQUIRED" | "DISABLED")}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
            >
              <option value="CONSENT_REQUIRED">CONSENT_REQUIRED</option>
              <option value="DISABLED">DISABLED</option>
            </select>
          </div>
        </div>

        <div className="space-y-4 rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <h2 className="text-base font-semibold">Privacy &amp; Consent Policy</h2>
          <label className="inline-flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={consentRequired}
              onChange={(e) => setConsentRequired(e.target.checked)}
            />
            <span>Require user consent before loading optional ad scripts &amp; tracking</span>
          </label>
          <div>
            <label className="block text-xs font-medium uppercase text-slate-500">
              Privacy Policy URL
            </label>
            <input
              value={privacyUrl}
              onChange={(e) => setPrivacyUrl(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
            />
          </div>
          <div>
            <label className="block text-xs font-medium uppercase text-slate-500">
              Cookie Policy URL
            </label>
            <input
              value={cookieUrl}
              onChange={(e) => setCookieUrl(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
            />
          </div>
          <div>
            <label className="block text-xs font-medium uppercase text-slate-500">
              Disallowed Page Types for AdSense (comma-separated)
            </label>
            <input
              value={disallowedPages}
              onChange={(e) => setDisallowedPages(e.target.value)}
              placeholder="SEARCH, CMS_PAGE"
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
            />
          </div>
        </div>

        {hasPermission("ads.manage_settings") && (
          <button
            type="submit"
            className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
          >
            Save Ad Settings
          </button>
        )}
      </form>
    </AdminShell>
  );
}
