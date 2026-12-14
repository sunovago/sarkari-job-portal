"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { adminAdsService } from "@/services/ads.service";
import { ApiClientError } from "@/lib/api-client";
import type {
  AdCampaignItem,
  AdCampaignType,
  AdCreativeInput,
  AdPlacementItem,
} from "@/types/ads";

export function AdCampaignForm({ initial }: { initial?: AdCampaignItem }) {
  const router = useRouter();
  const [placements, setPlacements] = useState<AdPlacementItem[]>([]);

  const [name, setName] = useState(initial?.name ?? "");
  const [advertiserName, setAdvertiserName] = useState(initial?.advertiser_name ?? "");
  const [campaignType, setCampaignType] = useState<AdCampaignType>(
    initial?.campaign_type ?? "CUSTOM_IMAGE"
  );
  const [placementId, setPlacementId] = useState(initial?.placement_id ?? "");
  const [destinationUrl, setDestinationUrl] = useState(initial?.destination_url ?? "");
  const [priority, setPriority] = useState(String(initial?.priority ?? 100));
  const [weight, setWeight] = useState(String(initial?.weight ?? 100));
  const [isActive, setIsActive] = useState(initial?.is_active ?? false);
  const [isSponsored, setIsSponsored] = useState(initial?.is_sponsored ?? false);
  const [sponsoredLabelHi, setSponsoredLabelHi] = useState(initial?.sponsored_label_hi ?? "");
  const [sponsoredLabelEn, setSponsoredLabelEn] = useState(initial?.sponsored_label_en ?? "");
  const [notes, setNotes] = useState(initial?.notes ?? "");

  const firstCreative = initial?.creatives[0];
  const [creativeType, setCreativeType] = useState<AdCreativeInput["creative_type"]>(
    firstCreative?.creative_type ?? "IMAGE"
  );
  const [imageUrl, setImageUrl] = useState(firstCreative?.image_url ?? "");
  const [altText, setAltText] = useState(firstCreative?.alt_text ?? "");
  const [htmlContent, setHtmlContent] = useState(firstCreative?.html_content ?? "");
  const [adsenseSlotId, setAdsenseSlotId] = useState(firstCreative?.adsense_slot_id ?? "");

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    adminAdsService
      .listPlacements()
      .then((res) => setPlacements(res.data))
      .catch(() => {});
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);

    const payload = {
      name: name.trim(),
      advertiser_name: advertiserName.trim(),
      campaign_type: campaignType,
      placement_id: placementId || null,
      destination_url: destinationUrl.trim() || null,
      priority: Number(priority) || 100,
      weight: Number(weight) || 100,
      target_devices: initial?.target_devices ?? ["DESKTOP", "TABLET", "MOBILE"],
      is_active: isActive,
      is_sponsored: isSponsored,
      sponsored_label_hi: sponsoredLabelHi.trim() || null,
      sponsored_label_en: sponsoredLabelEn.trim() || null,
      notes: notes.trim() || null,
      creatives: [
        {
          creative_type: creativeType,
          image_url: creativeType === "IMAGE" ? imageUrl.trim() || null : null,
          alt_text: altText.trim() || null,
          html_content: creativeType === "HTML" ? htmlContent.trim() || null : null,
          adsense_slot_id:
            creativeType === "ADSENSE_UNIT" ? adsenseSlotId.trim() || null : null,
          is_active: true,
        },
      ],
    };

    try {
      if (initial) {
        await adminAdsService.updateCampaign(initial.id, payload);
      } else {
        await adminAdsService.createCampaign(payload);
      }
      router.push("/admin/advertisements/campaigns");
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : "Failed to save campaign.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="max-w-3xl space-y-5">
      {error && (
        <div className="rounded-lg border border-rose-300 bg-rose-50 p-3 text-sm text-rose-800">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900 sm:grid-cols-2">
        <div>
          <label className="block text-xs font-medium uppercase text-slate-500">
            Campaign Name *
          </label>
          <input
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
          />
        </div>
        <div>
          <label className="block text-xs font-medium uppercase text-slate-500">
            Advertiser Name *
          </label>
          <input
            required
            value={advertiserName}
            onChange={(e) => setAdvertiserName(e.target.value)}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
          />
        </div>
        <div>
          <label className="block text-xs font-medium uppercase text-slate-500">
            Campaign Type
          </label>
          <select
            value={campaignType}
            onChange={(e) => setCampaignType(e.target.value as AdCampaignType)}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
          >
            <option value="CUSTOM_IMAGE">CUSTOM_IMAGE</option>
            <option value="CUSTOM_HTML">CUSTOM_HTML</option>
            <option value="ADSENSE">ADSENSE</option>
            <option value="THIRD_PARTY_NETWORK">THIRD_PARTY_NETWORK</option>
            <option value="SPONSORED">SPONSORED</option>
          </select>
        </div>
        <div>
          <label className="block text-xs font-medium uppercase text-slate-500">Placement</label>
          <select
            value={placementId}
            onChange={(e) => setPlacementId(e.target.value)}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
          >
            <option value="">-- Select Placement --</option>
            {placements.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name} ({p.page_type}/{p.position})
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-xs font-medium uppercase text-slate-500">
            Destination URL
          </label>
          <input
            type="url"
            value={destinationUrl}
            onChange={(e) => setDestinationUrl(e.target.value)}
            placeholder="https://..."
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
          />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-medium uppercase text-slate-500">Priority</label>
            <input
              type="number"
              min={1}
              value={priority}
              onChange={(e) => setPriority(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
            />
          </div>
          <div>
            <label className="block text-xs font-medium uppercase text-slate-500">Weight</label>
            <input
              type="number"
              min={1}
              value={weight}
              onChange={(e) => setWeight(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
            />
          </div>
        </div>
        <label className="inline-flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={isActive}
            onChange={(e) => setIsActive(e.target.checked)}
          />
          <span>Active</span>
        </label>
        <label className="inline-flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={isSponsored}
            onChange={(e) => setIsSponsored(e.target.checked)}
          />
          <span>Show Sponsored Content Label</span>
        </label>
        {isSponsored && (
          <>
            <input
              value={sponsoredLabelHi}
              onChange={(e) => setSponsoredLabelHi(e.target.value)}
              placeholder="प्रायोजित"
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
            />
            <input
              value={sponsoredLabelEn}
              onChange={(e) => setSponsoredLabelEn(e.target.value)}
              placeholder="Sponsored"
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
            />
          </>
        )}
      </div>

      <div className="space-y-3 rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
        <h2 className="text-sm font-semibold">Creative Asset</h2>
        <select
          value={creativeType}
          onChange={(e) => setCreativeType(e.target.value as AdCreativeInput["creative_type"])}
          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
        >
          <option value="IMAGE">IMAGE</option>
          <option value="HTML">HTML (Sanitized)</option>
          <option value="ADSENSE_UNIT">ADSENSE_UNIT</option>
          <option value="THIRD_PARTY_TAG">THIRD_PARTY_TAG</option>
        </select>
        {creativeType === "IMAGE" && (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <input
              type="url"
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
              placeholder="https://cdn.example.com/banner.png"
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
            />
            <input
              value={altText}
              onChange={(e) => setAltText(e.target.value)}
              placeholder="Accessible Alt Text"
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
            />
          </div>
        )}
        {creativeType === "HTML" && (
          <textarea
            rows={4}
            value={htmlContent}
            onChange={(e) => setHtmlContent(e.target.value)}
            placeholder="<div>Sanitized HTML snippet</div>"
            className="w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-xs dark:border-slate-700 dark:bg-slate-950"
          />
        )}
        {creativeType === "ADSENSE_UNIT" && (
          <input
            value={adsenseSlotId}
            onChange={(e) => setAdsenseSlotId(e.target.value)}
            placeholder="AdSense Slot ID (e.g. 1234567890)"
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
          />
        )}
        <textarea
          rows={2}
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Internal campaign notes"
          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
        />
      </div>

      <div className="flex items-center gap-3">
        <button
          type="submit"
          disabled={saving}
          className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
        >
          {saving ? "Saving..." : initial ? "Update Campaign" : "Create Campaign"}
        </button>
        <button
          type="button"
          onClick={() => router.push("/admin/advertisements/campaigns")}
          className="rounded-lg border border-slate-300 px-4 py-2.5 text-sm font-medium hover:bg-slate-100 dark:border-slate-700 dark:hover:bg-slate-800"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}
