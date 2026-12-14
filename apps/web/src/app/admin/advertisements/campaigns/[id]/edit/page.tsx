"use client";

import React, { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { AdminShell } from "@/features/admin/admin-shell";
import { AdCampaignForm } from "@/features/admin/ad-campaign-form";
import { adminAdsService } from "@/services/ads.service";
import type { AdCampaignItem } from "@/types/ads";

export default function AdminEditAdCampaignPage() {
  const params = useParams<{ id: string }>();
  const [campaign, setCampaign] = useState<AdCampaignItem | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!params?.id) return;
    adminAdsService
      .getCampaign(params.id)
      .then((res) => setCampaign(res.data))
      .catch((err) => setError(err instanceof Error ? err.message : "Failed to load campaign."));
  }, [params?.id]);

  return (
    <AdminShell title="Edit Ad Campaign">
      {error && <p className="text-sm text-rose-600">{error}</p>}
      {!campaign && !error && <p className="text-sm text-slate-500">Loading campaign...</p>}
      {campaign && <AdCampaignForm initial={campaign} />}
    </AdminShell>
  );
}
