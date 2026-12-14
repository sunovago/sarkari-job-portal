"use client";

import React, { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { AdFallback } from "@/components/ads/ad-fallback";
import { useAdConsent } from "@/components/ads/consent-context";
import { SponsoredContentLabel } from "@/components/ads/sponsored-content-label";
import { publicAdsService } from "@/services/ads.service";
import type { AdDeviceType, AdPageType, AdPosition, PublicAdServe } from "@/types/ads";

const POSITION_MIN_HEIGHT: Record<AdPosition, string> = {
  HEADER: "min-h-[60px]",
  BELOW_HEADER: "min-h-[60px]",
  ABOVE_CONTENT: "min-h-[90px]",
  IN_CONTENT: "min-h-[90px]",
  BETWEEN_CONTENT: "min-h-[90px]",
  SIDEBAR_TOP: "min-h-[240px]",
  SIDEBAR_MIDDLE: "min-h-[240px]",
  SIDEBAR_BOTTOM: "min-h-[240px]",
  BELOW_CONTENT: "min-h-[90px]",
  FOOTER: "min-h-[72px]",
};

function detectDevice(): AdDeviceType {
  if (typeof window === "undefined") return "DESKTOP";
  const width = window.innerWidth;
  if (width < 640) return "MOBILE";
  if (width < 1024) return "TABLET";
  return "DESKTOP";
}

function isSafeHttpUrl(url: string | null | undefined): url is string {
  if (!url) return false;
  try {
    const parsed = new URL(url);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

export interface AdSlotProps {
  pageType: AdPageType;
  position: AdPosition;
  placementKey?: string;
  locale?: string;
  fallbackLabel?: string;
  className?: string;
}

export function AdSlot({
  pageType,
  position,
  placementKey,
  locale = "hi",
  fallbackLabel,
  className,
}: AdSlotProps) {
  const { config, canLoadAdTracking } = useAdConsent();
  const [served, setServed] = useState<PublicAdServe | null>(null);
  const [loaded, setLoaded] = useState(false);
  const impressionTrackedRef = useRef(false);

  useEffect(() => {
    let active = true;
    const device = detectDevice();
    publicAdsService
      .serve({
        page_type: pageType,
        position,
        device,
        placement_key: placementKey,
      })
      .then((res) => {
        if (active) {
          setServed(res.data);
          setLoaded(true);
        }
      })
      .catch(() => {
        if (active) {
          setServed(null);
          setLoaded(true);
        }
      });

    return () => {
      active = false;
    };
  }, [pageType, position, placementKey]);

  useEffect(() => {
    if (!served || !served.campaign_id || !canLoadAdTracking || impressionTrackedRef.current) {
      return;
    }
    impressionTrackedRef.current = true;
    void publicAdsService
      .trackEvent({
        event_type: "IMPRESSION",
        placement_id: served.placement_id,
        campaign_id: served.campaign_id,
        device_category: detectDevice(),
        page_type: pageType,
        consent_granted: true,
      })
      .catch(() => {});
  }, [served, canLoadAdTracking, pageType]);

  if (!loaded || !served) {
    return null;
  }

  const minHeight = POSITION_MIN_HEIGHT[position] ?? "min-h-[60px]";

  if (!served.creative) {
    return (
      <AdFallback
        behavior={served.fallback_behavior}
        label={fallbackLabel}
        minHeightClass={minHeight}
        className={className}
      />
    );
  }

  const handleClick = () => {
    if (!served.campaign_id || !canLoadAdTracking) return;
    void publicAdsService
      .trackEvent({
        event_type: "CLICK",
        placement_id: served.placement_id,
        campaign_id: served.campaign_id,
        device_category: detectDevice(),
        page_type: pageType,
        consent_granted: true,
      })
      .catch(() => {});
  };

  const creative = served.creative;
  const safeHref = isSafeHttpUrl(served.destination_url) ? served.destination_url : null;

  return (
    <div
      data-ad-placement={served.placement_key}
      data-ad-position={position}
      className={cn(
        "relative flex w-full flex-col items-center justify-center overflow-hidden rounded-lg border border-border/60 bg-card/50 p-2",
        minHeight,
        className
      )}
    >
      {(served.is_sponsored || served.campaign_type === "SPONSORED") && (
        <div className="mb-1.5 flex w-full justify-end">
          <SponsoredContentLabel
            labelHi={served.sponsored_label_hi}
            labelEn={served.sponsored_label_en}
            locale={locale}
          />
        </div>
      )}

      {creative.creative_type === "IMAGE" && isSafeHttpUrl(creative.image_url) && (
        safeHref ? (
          <a
            href={safeHref}
            target="_blank"
            rel="noopener noreferrer sponsored"
            onClick={handleClick}
            className="block max-w-full"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={creative.image_url}
              alt={creative.alt_text ?? creative.title ?? "Advertisement"}
              width={creative.width ?? undefined}
              height={creative.height ?? undefined}
              loading="lazy"
              className="max-h-64 w-auto max-w-full rounded object-contain"
            />
          </a>
        ) : (
          /* eslint-disable-next-line @next/next/no-img-element */
          <img
            src={creative.image_url}
            alt={creative.alt_text ?? creative.title ?? "Advertisement"}
            width={creative.width ?? undefined}
            height={creative.height ?? undefined}
            loading="lazy"
            className="max-h-64 w-auto max-w-full rounded object-contain"
          />
        )
      )}

      {creative.creative_type === "HTML" && creative.html_content && (
        <div
          className="w-full text-center text-sm"
          onClick={handleClick}
          dangerouslySetInnerHTML={{ __html: creative.html_content }}
        />
      )}

      {creative.creative_type === "ADSENSE_UNIT" &&
        config?.adsense_enabled &&
        config.adsense_publisher_id &&
        creative.adsense_slot_id &&
        canLoadAdTracking && (
          <ins
            className="adsbygoogle block w-full"
            data-ad-client={config.adsense_publisher_id}
            data-ad-slot={creative.adsense_slot_id}
            data-ad-format={served.is_responsive ? "auto" : undefined}
            data-full-width-responsive={served.is_responsive ? "true" : "false"}
          />
        )}
    </div>
  );
}

export function ResponsiveAdSlot(props: AdSlotProps) {
  return <AdSlot {...props} />;
}
