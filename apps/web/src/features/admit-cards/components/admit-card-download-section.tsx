import { Download, ExternalLink, ShieldAlert } from "lucide-react";
import type { AdmitCardDetail } from "@sarkari/shared";
import type { Dictionary } from "@/i18n/get-dictionary";
import { SAFE_EXTERNAL_LINK_PROPS, sanitizeExternalUrl } from "@/lib/url-safety";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

interface AdmitCardDownloadSectionProps {
  admitCard: AdmitCardDetail;
  dict: Dictionary;
}

export function AdmitCardDownloadSection({ admitCard, dict }: AdmitCardDownloadSectionProps) {
  const safeDownload = sanitizeExternalUrl(admitCard.downloadUrl);
  const safeExamCity = sanitizeExternalUrl(admitCard.examCityUrl);
  const safeNotification = sanitizeExternalUrl(admitCard.officialNotificationUrl);
  const safeWebsite = sanitizeExternalUrl(admitCard.officialWebsiteUrl);

  const links = [
    { label: dict.admitCardsModule.detail.links.downloadAdmitCard, url: safeDownload },
    { label: dict.admitCardsModule.detail.links.examCity, url: safeExamCity },
    { label: dict.admitCardsModule.detail.links.officialNotification, url: safeNotification },
    { label: dict.admitCardsModule.detail.links.officialWebsite, url: safeWebsite },
  ].filter((item): item is { label: string; url: string } => Boolean(item.url));

  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex items-center gap-2">
          <Download className="h-5 w-5 text-primary" aria-hidden="true" />
          <CardTitle>{dict.admitCardsModule.detail.downloadSectionTitle}</CardTitle>
        </div>
        <CardDescription className="flex items-start gap-1.5 pt-1">
          <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" aria-hidden="true" />
          <span>{dict.admitCardsModule.detail.officialPortalDisclaimer}</span>
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-4 text-sm">
        {admitCard.requiredLoginFields.length > 0 ? (
          <div className="rounded-md border bg-muted/30 p-3">
            <p className="font-semibold text-foreground">
              {dict.admitCardsModule.detail.requiredLoginLabel}:
            </p>
            <ul className="mt-1.5 list-disc space-y-1 pl-5 text-muted-foreground">
              {admitCard.requiredLoginFields.map((field) => (
                <li key={field}>{field}</li>
              ))}
            </ul>
          </div>
        ) : null}

        {links.length === 0 ? (
          <p className="text-muted-foreground">{dict.jobsModule.detail.links.unavailable}</p>
        ) : (
          <ul className="divide-y">
            {links.map((link) => (
              <li
                key={`${link.label}-${link.url}`}
                className="flex items-center justify-between gap-3 py-3"
              >
                <span className="font-medium text-foreground">{link.label}</span>
                <a
                  href={link.url}
                  {...SAFE_EXTERNAL_LINK_PROPS}
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-md border border-primary/30 bg-primary/5 px-3 py-1.5 text-xs font-semibold text-primary transition-colors hover:bg-primary hover:text-primary-foreground sm:text-sm"
                >
                  <span>{dict.common.officialLink}</span>
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}
