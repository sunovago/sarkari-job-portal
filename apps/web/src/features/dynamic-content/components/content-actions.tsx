"use client";

import * as React from "react";
import { ArrowUp, Check, Copy, Printer, Share2 } from "lucide-react";
import type { Locale } from "@sarkari/shared";
import { Button } from "@/components/ui/button";

export function ContentActions({
  locale,
  title,
}: {
  locale: Locale;
  title: string;
}) {
  const [copied, setCopied] = React.useState(false);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard unavailable
    }
  }

  async function handleShare() {
    if (navigator.share) {
      try {
        await navigator.share({ title, url: window.location.href });
        return;
      } catch {
        // Fallback to copy
      }
    }
    await handleCopy();
  }

  function handlePrint() {
    window.print();
  }

  function handleTop() {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  return (
    <div className="flex flex-wrap items-center gap-2 print:hidden">
      <Button type="button" variant="outline" size="sm" onClick={() => void handleCopy()}>
        {copied ? <Check className="mr-1.5 h-3.5 w-3.5" /> : <Copy className="mr-1.5 h-3.5 w-3.5" />}
        {copied
          ? locale === "hi"
            ? "लिंक कॉपी हुआ"
            : "Copied"
          : locale === "hi"
            ? "लिंक कॉपी करें"
            : "Copy Link"}
      </Button>
      <Button type="button" variant="outline" size="sm" onClick={() => void handleShare()}>
        <Share2 className="mr-1.5 h-3.5 w-3.5" />
        {locale === "hi" ? "शेयर करें" : "Share"}
      </Button>
      <Button type="button" variant="outline" size="sm" onClick={handlePrint}>
        <Printer className="mr-1.5 h-3.5 w-3.5" />
        {locale === "hi" ? "प्रिंट" : "Print"}
      </Button>
      <Button type="button" variant="ghost" size="sm" onClick={handleTop}>
        <ArrowUp className="mr-1.5 h-3.5 w-3.5" />
        {locale === "hi" ? "ऊपर जाएं" : "Back to top"}
      </Button>
    </div>
  );
}
