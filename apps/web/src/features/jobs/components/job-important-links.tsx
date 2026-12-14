import { ExternalLink, Link2 } from "lucide-react";
import type { JobDetail } from "@sarkari/shared";
import type { Dictionary } from "@/i18n/get-dictionary";
import { SAFE_EXTERNAL_LINK_PROPS, sanitizeExternalUrl } from "@/lib/url-safety";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

interface JobImportantLinksProps {
  job: JobDetail;
  dict: Dictionary;
}

export function JobImportantLinks({ job, dict }: JobImportantLinksProps) {
  const candidateLinks = [
    {
      label: dict.jobsModule.detail.links.applyOnline,
      url: sanitizeExternalUrl(job.applyOnlineUrl),
    },
    {
      label: dict.jobsModule.detail.links.officialNotification,
      url: sanitizeExternalUrl(job.officialNotificationUrl),
    },
    {
      label: dict.jobsModule.detail.links.officialWebsite,
      url: sanitizeExternalUrl(job.officialWebsiteUrl),
    },
    {
      label: dict.jobsModule.detail.links.officialSyllabus,
      url: sanitizeExternalUrl(job.syllabusDocumentUrl),
    },
    ...(job.additionalLinks ?? []).map((item) => ({
      label: item.label,
      url: sanitizeExternalUrl(item.url),
    })),
  ];

  const validLinks = candidateLinks.filter(
    (item): item is { label: string; url: string } => Boolean(item.url)
  );

  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex items-center gap-2">
          <Link2 className="h-5 w-5 text-primary" aria-hidden="true" />
          <CardTitle>{dict.jobsModule.detail.importantLinksTitle}</CardTitle>
        </div>
        <CardDescription>{dict.jobsModule.detail.externalLinkNote}</CardDescription>
      </CardHeader>
      <CardContent>
        {validLinks.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            {dict.jobsModule.detail.links.unavailable}
          </p>
        ) : (
          <ul className="divide-y text-sm">
            {validLinks.map((link) => (
              <li key={`${link.label}-${link.url}`} className="flex items-center justify-between gap-3 py-3">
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
