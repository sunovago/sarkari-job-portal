"use client";

import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import Link from "next/link";
import { publicAdsService } from "@/services/ads.service";
import type { PublicAdConfig } from "@/types/ads";

export type ConsentStatus = "unset" | "granted" | "denied";

const CONSENT_STORAGE_KEY = "portal_ad_consent_v1";

interface AdConsentContextValue {
  config: PublicAdConfig | null;
  consentStatus: ConsentStatus;
  canLoadAdTracking: boolean;
  grantConsent: () => void;
  denyConsent: () => void;
  revokeConsent: () => void;
}

const AdConsentContext = createContext<AdConsentContextValue>({
  config: null,
  consentStatus: "unset",
  canLoadAdTracking: false,
  grantConsent: () => {},
  denyConsent: () => {},
  revokeConsent: () => {},
});

export function AdConsentProvider({ children }: { children: React.ReactNode }) {
  const [config, setConfig] = useState<PublicAdConfig | null>(null);
  const [consentStatus, setConsentStatus] = useState<ConsentStatus>("unset");

  useEffect(() => {
    try {
      const stored = window.localStorage.getItem(CONSENT_STORAGE_KEY);
      if (stored === "granted" || stored === "denied") {
        setConsentStatus(stored);
      }
    } catch {
      // Ignore storage errors in restricted environments
    }

    let active = true;
    publicAdsService
      .getConfig()
      .then((res) => {
        if (active) setConfig(res.data);
      })
      .catch(() => {
        // Keep config null when API is unavailable
      });
    return () => {
      active = false;
    };
  }, []);

  const grantConsent = useCallback(() => {
    setConsentStatus("granted");
    try {
      window.localStorage.setItem(CONSENT_STORAGE_KEY, "granted");
    } catch {
      // Ignore storage errors
    }
  }, []);

  const denyConsent = useCallback(() => {
    setConsentStatus("denied");
    try {
      window.localStorage.setItem(CONSENT_STORAGE_KEY, "denied");
    } catch {
      // Ignore storage errors
    }
  }, []);

  const revokeConsent = useCallback(() => {
    setConsentStatus("unset");
    try {
      window.localStorage.removeItem(CONSENT_STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
  }, []);

  const canLoadAdTracking =
    config !== null && (!config.consent_required || consentStatus === "granted");

  return (
    <AdConsentContext.Provider
      value={{
        config,
        consentStatus,
        canLoadAdTracking,
        grantConsent,
        denyConsent,
        revokeConsent,
      }}
    >
      {children}
    </AdConsentContext.Provider>
  );
}

export function useAdConsent(): AdConsentContextValue {
  return useContext(AdConsentContext);
}

export function ConsentAwareAdLoader() {
  const { config, consentStatus, canLoadAdTracking, grantConsent, denyConsent } = useAdConsent();

  useEffect(() => {
    if (!config || !config.adsense_enabled || !config.adsense_publisher_id) return;
    if (config.script_loading_mode === "DISABLED") return;
    if (!canLoadAdTracking) return;

    const existing = document.querySelector(
      `script[data-adsense-client="${config.adsense_publisher_id}"]`
    );
    if (existing) return;

    const script = document.createElement("script");
    script.async = true;
    script.crossOrigin = "anonymous";
    script.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${encodeURIComponent(
      config.adsense_publisher_id
    )}`;
    script.setAttribute("data-adsense-client", config.adsense_publisher_id);
    document.head.appendChild(script);
  }, [config, canLoadAdTracking]);

  if (!config || !config.consent_required || consentStatus !== "unset") {
    return null;
  }

  return (
    <aside
      aria-label="Cookie and Advertising Consent"
      className="fixed bottom-4 right-4 z-40 max-w-sm rounded-xl border border-border bg-background/95 p-4 text-xs shadow-lg backdrop-blur"
    >
      <p className="font-semibold text-foreground">Privacy &amp; Advertising Preferences</p>
      <p className="mt-1 text-muted-foreground">
        Essential cookies keep navigation working. Optional advertising cookies are loaded only with
        your consent.{" "}
        <Link href={config.privacy_policy_url} className="underline">
          Privacy Policy
        </Link>{" "}
        ·{" "}
        <Link href={config.cookie_policy_url} className="underline">
          Cookie Policy
        </Link>
      </p>
      <div className="mt-3 flex items-center gap-2">
        <button
          type="button"
          onClick={grantConsent}
          className="rounded-md bg-primary px-3 py-1.5 font-medium text-primary-foreground hover:opacity-90"
        >
          Accept Optional Ads
        </button>
        <button
          type="button"
          onClick={denyConsent}
          className="rounded-md border border-border px-3 py-1.5 font-medium text-foreground hover:bg-muted"
        >
          Necessary Only
        </button>
      </div>
    </aside>
  );
}
