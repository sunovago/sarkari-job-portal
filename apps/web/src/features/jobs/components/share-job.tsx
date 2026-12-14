"use client";

import * as React from "react";
import { Check, Copy, Share2 } from "lucide-react";
import type { Dictionary } from "@/i18n/get-dictionary";
import { SAFE_EXTERNAL_LINK_PROPS } from "@/lib/url-safety";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface ShareJobProps {
  title: string;
  url: string;
  dict: Dictionary;
}

export function ShareJob({ title, url, dict }: ShareJobProps) {
  const [copied, setCopied] = React.useState(false);
  const [canNativeShare, setCanNativeShare] = React.useState(false);

  React.useEffect(() => {
    setCanNativeShare(typeof navigator !== "undefined" && typeof navigator.share === "function");
  }, []);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopied(false);
    }
  }

  async function handleNativeShare() {
    if (!canNativeShare) return;
    try {
      await navigator.share({ title, url });
    } catch {
      // User cancelled native share sheet
    }
  }

  const encodedUrl = encodeURIComponent(url);
  const encodedText = encodeURIComponent(`${title} - ${url}`);

  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex items-center gap-2">
          <Share2 className="h-4 w-4 text-primary" aria-hidden="true" />
          <CardTitle className="text-base">{dict.jobsModule.detail.shareTitle}</CardTitle>
        </div>
      </CardHeader>
      <CardContent className="flex flex-wrap gap-2">
        <Button variant="outline" size="sm" onClick={handleCopy} className="gap-1.5">
          {copied ? (
            <>
              <Check className="h-4 w-4 text-emerald-600" aria-hidden="true" />
              <span>{dict.jobsModule.detail.shareCopied}</span>
            </>
          ) : (
            <>
              <Copy className="h-4 w-4" aria-hidden="true" />
              <span>{dict.jobsModule.detail.shareCopy}</span>
            </>
          )}
        </Button>

        <a
          href={`https://wa.me/?text=${encodedText}`}
          {...SAFE_EXTERNAL_LINK_PROPS}
          className="inline-flex h-9 items-center justify-center rounded-md border border-input bg-background px-3 text-sm font-medium transition-colors hover:bg-muted"
        >
          {dict.jobsModule.detail.shareWhatsApp}
        </a>

        <a
          href={`https://t.me/share/url?url=${encodedUrl}&text=${encodeURIComponent(title)}`}
          {...SAFE_EXTERNAL_LINK_PROPS}
          className="inline-flex h-9 items-center justify-center rounded-md border border-input bg-background px-3 text-sm font-medium transition-colors hover:bg-muted"
        >
          {dict.jobsModule.detail.shareTelegram}
        </a>

        {canNativeShare ? (
          <Button variant="secondary" size="sm" onClick={handleNativeShare}>
            {dict.jobsModule.detail.shareNative}
          </Button>
        ) : null}
      </CardContent>
    </Card>
  );
}
