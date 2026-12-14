import { BookOpen, ExternalLink } from "lucide-react";
import type { JobDetail } from "@sarkari/shared";
import type { Dictionary } from "@/i18n/get-dictionary";
import { SAFE_EXTERNAL_LINK_PROPS, sanitizeExternalUrl } from "@/lib/url-safety";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface JobSyllabusProps {
  job: JobDetail;
  dict: Dictionary;
}

export function JobSyllabus({ job, dict }: JobSyllabusProps) {
  const sections = job.syllabus ?? [];
  const safeSyllabusUrl = sanitizeExternalUrl(job.syllabusDocumentUrl);

  if (sections.length === 0 && !safeSyllabusUrl) {
    return null;
  }

  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <BookOpen className="h-5 w-5 text-primary" aria-hidden="true" />
            <CardTitle>{dict.jobsModule.detail.syllabusTitle}</CardTitle>
          </div>
          {safeSyllabusUrl ? (
            <a
              href={safeSyllabusUrl}
              {...SAFE_EXTERNAL_LINK_PROPS}
              className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline sm:text-sm"
            >
              <span>{dict.jobsModule.detail.syllabusPdfLabel}</span>
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          ) : null}
        </div>
      </CardHeader>

      {sections.length > 0 ? (
        <CardContent className="grid gap-4 sm:grid-cols-2">
          {sections.map((section) => (
            <div key={section.subject} className="rounded-md border bg-muted/20 p-4 space-y-2">
              <h4 className="font-semibold text-foreground">{section.subject}</h4>
              <ul className="list-disc space-y-1 pl-5 text-xs text-muted-foreground sm:text-sm">
                {section.topics.map((topic) => (
                  <li key={topic}>{topic}</li>
                ))}
              </ul>
              {section.subtopics && section.subtopics.length > 0 ? (
                <ul className="list-circle space-y-1 pl-8 text-xs text-muted-foreground">
                  {section.subtopics.map((sub) => (
                    <li key={sub}>{sub}</li>
                  ))}
                </ul>
              ) : null}
            </div>
          ))}
        </CardContent>
      ) : null}
    </Card>
  );
}
