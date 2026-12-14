import React from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { AdFallback } from "@/components/ads/ad-fallback";
import { AdSlot } from "@/components/ads/ad-slot";
import { AdConsentProvider, ConsentAwareAdLoader } from "@/components/ads/consent-context";
import { SponsoredContentLabel } from "@/components/ads/sponsored-content-label";
import { publicAdsService } from "@/services/ads.service";

describe("Phase 9 Advertisement & Consent Components", () => {
  beforeEach(() => {
    window.localStorage.clear();
    document.head.querySelectorAll("script[data-adsense-client]").forEach((el) => el.remove());
    vi.restoreAllMocks();
  });

  it("renders SponsoredContentLabel in Hindi and English", () => {
    const { rerender } = render(<SponsoredContentLabel locale="hi" />);
    expect(screen.getByText("प्रायोजित")).toBeInTheDocument();
    rerender(<SponsoredContentLabel locale="en" labelEn="Partner Ad" />);
    expect(screen.getByText("Partner Ad")).toBeInTheDocument();
  });

  it("renders AdFallback only when fallback behavior is HOUSE_MESSAGE", () => {
    const { container, rerender } = render(<AdFallback behavior="HIDE" />);
    expect(container.firstChild).toBeNull();
    rerender(<AdFallback behavior="HOUSE_MESSAGE" label="Reserved Ad Slot" />);
    expect(screen.getByText("Reserved Ad Slot")).toBeInTheDocument();
  });

  it("hides disabled AdSlot and renders eligible sponsored image creative", async () => {
    vi.spyOn(publicAdsService, "getConfig").mockResolvedValue({
      data: {
        adsense_enabled: false,
        adsense_publisher_id: null,
        script_loading_mode: "CONSENT_REQUIRED",
        consent_required: true,
        privacy_policy_url: "/hi/privacy-policy",
        cookie_policy_url: "/hi/cookie-policy",
        disallowed_page_types: [],
      },
    });
    const serveMock = vi.spyOn(publicAdsService, "serve").mockResolvedValueOnce({ data: null });

    const { container, rerender } = render(
      <AdConsentProvider>
        <AdSlot pageType="HOMEPAGE" position="HEADER" />
      </AdConsentProvider>
    );
    await waitFor(() => expect(serveMock).toHaveBeenCalledTimes(1));
    expect(container.querySelector("[data-ad-placement]")).toBeNull();

    serveMock.mockResolvedValueOnce({
      data: {
        placement_id: "p1",
        placement_key: "home_header",
        position: "HEADER",
        ad_format: "RESPONSIVE",
        is_responsive: true,
        fallback_behavior: "HIDE",
        campaign_id: "c1",
        campaign_type: "SPONSORED",
        destination_url: "https://example.gov.in/prep",
        is_sponsored: true,
        sponsored_label_hi: "प्रायोजित",
        sponsored_label_en: "Sponsored",
        creative: {
          id: "cr1",
          creative_type: "IMAGE",
          title: "Exam Guide",
          image_url: "https://example.gov.in/banner.png",
          alt_text: "Exam Guide Banner",
          html_content: null,
          adsense_slot_id: null,
          width: 728,
          height: 90,
        },
      },
    });

    rerender(
      <AdConsentProvider>
        <AdSlot pageType="JOB_LISTING" position="HEADER" locale="en" />
      </AdConsentProvider>
    );
    await waitFor(() => expect(screen.getByAltText("Exam Guide Banner")).toBeInTheDocument());
    expect(screen.getByText("Sponsored")).toBeInTheDocument();
    const link = screen.getByRole("link");
    expect(link).toHaveAttribute("rel", "noopener noreferrer sponsored");
  });

  it("loads AdSense script only after user grants consent", async () => {
    vi.spyOn(publicAdsService, "getConfig").mockResolvedValue({
      data: {
        adsense_enabled: true,
        adsense_publisher_id: "ca-pub-1234567890123456",
        script_loading_mode: "CONSENT_REQUIRED",
        consent_required: true,
        privacy_policy_url: "/hi/privacy-policy",
        cookie_policy_url: "/hi/cookie-policy",
        disallowed_page_types: [],
      },
    });

    render(
      <AdConsentProvider>
        <ConsentAwareAdLoader />
      </AdConsentProvider>
    );

    const acceptBtn = await screen.findByRole("button", { name: /Accept Optional Ads/i });
    expect(document.querySelector('script[data-adsense-client]')).toBeNull();

    fireEvent.click(acceptBtn);
    await waitFor(() =>
      expect(
        document.querySelector('script[data-adsense-client="ca-pub-1234567890123456"]')
      ).not.toBeNull()
    );
  });
});
