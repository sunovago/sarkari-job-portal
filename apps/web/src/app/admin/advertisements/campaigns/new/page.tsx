"use client";

import { AdminShell } from "@/features/admin/admin-shell";
import { AdCampaignForm } from "@/features/admin/ad-campaign-form";

export default function AdminNewAdCampaignPage() {
  return (
    <AdminShell title="Create Ad Campaign">
      <AdCampaignForm />
    </AdminShell>
  );
}
