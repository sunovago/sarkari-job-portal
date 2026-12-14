import { ExternalLink, FileText } from "lucide-react";
import type { AnswerKeyDetail, CommonDocument } from "@sarkari/shared";
import type { Dictionary } from "@/i18n/get-dictionary";
import { SAFE_EXTERNAL_LINK_PROPS, sanitizeExternalUrl } from "@/lib/url-safety";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

interface AnswerKeyDocumentListProps {
  answerKey: AnswerKeyDetail;
  dict: Dictionary;
}

function DocumentRows({ docs, linkLabel }: { docs: CommonDocument[]; linkLabel: string }) {
  const validDocs = docs
    .map((doc) => ({ ...doc, safeUrl: sanitizeExternalUrl(doc.url) }))
    .filter((doc): doc is CommonDocument & { safeUrl: string } => Boolean(doc.safeUrl));

  if (validDocs.length === 0) {
    return null;
  }

  return (
    <ul className="divide-y text-sm">
      {validDocs.map((doc) => (
        <li key={doc.id} className="flex items-center justify-between gap-3 py-2.5">
          <div>
            <p className="font-medium text-foreground">{doc.title}</p>
            {doc.fileFormat || doc.fileSize ? (
              <p className="text-xs text-muted-foreground">
                {[doc.fileFormat, doc.fileSize].filter(Boolean).join(" • ")}
              </p>
            ) : null}
          </div>
          <a
            href={doc.safeUrl}
            {...SAFE_EXTERNAL_LINK_PROPS}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-md border border-primary/30 bg-primary/5 px-3 py-1.5 text-xs font-semibold text-primary transition-colors hover:bg-primary hover:text-primary-foreground"
          >
            <span>{linkLabel}</span>
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
        </li>
      ))}
    </ul>
  );
}

export function AnswerKeyDocumentList({ answerKey, dict }: AnswerKeyDocumentListProps) {
  const safeResponseSheet = sanitizeExternalUrl(answerKey.responseSheetUrl);
  const safeMainDownload = sanitizeExternalUrl(answerKey.downloadUrl);
  const validAnswerDocs = answerKey.answerKeyDocuments.filter((doc) =>
    Boolean(sanitizeExternalUrl(doc.url))
  );
  const validQuestionDocs = answerKey.questionPaperDocuments.filter((doc) =>
    Boolean(sanitizeExternalUrl(doc.url))
  );
  const hasAnswerDocs = validAnswerDocs.length > 0;
  const hasQuestionDocs = validQuestionDocs.length > 0;

  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex items-center gap-2">
          <FileText className="h-5 w-5 text-primary" aria-hidden="true" />
          <CardTitle>{dict.answerKeysModule.detail.documentsTitle}</CardTitle>
        </div>
        <CardDescription>{dict.jobsModule.detail.externalLinkNote}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {!hasAnswerDocs && !hasQuestionDocs && !safeResponseSheet && !safeMainDownload ? (
          <p className="text-sm text-muted-foreground">
            {dict.jobsModule.detail.links.unavailable}
          </p>
        ) : (
          <>
            {hasAnswerDocs ? (
              <div className="space-y-1.5">
                <h4 className="text-sm font-semibold">{dict.answerKeysModule.detail.answerKeyDocs}</h4>
                <DocumentRows
                  docs={answerKey.answerKeyDocuments}
                  linkLabel={dict.common.officialLink}
                />
              </div>
            ) : null}

            {hasQuestionDocs ? (
              <div className="space-y-1.5">
                <h4 className="text-sm font-semibold">
                  {dict.answerKeysModule.detail.questionPaperDocs}
                </h4>
                <DocumentRows
                  docs={answerKey.questionPaperDocuments}
                  linkLabel={dict.common.officialLink}
                />
              </div>
            ) : null}

            {safeMainDownload && !hasAnswerDocs ? (
              <div className="flex items-center justify-between gap-3 border-t pt-3 text-sm">
                <span className="font-medium">{dict.answerKeysModule.card.download}</span>
                <a
                  href={safeMainDownload}
                  {...SAFE_EXTERNAL_LINK_PROPS}
                  className="inline-flex items-center gap-1.5 font-semibold text-primary hover:underline"
                >
                  <span>{dict.common.officialLink}</span>
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </div>
            ) : null}

            {safeResponseSheet ? (
              <div className="flex items-center justify-between gap-3 border-t pt-3 text-sm">
                <span className="font-medium">{dict.answerKeysModule.detail.responseSheetLabel}</span>
                <a
                  href={safeResponseSheet}
                  {...SAFE_EXTERNAL_LINK_PROPS}
                  className="inline-flex items-center gap-1.5 font-semibold text-primary hover:underline"
                >
                  <span>{dict.common.officialLink}</span>
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </div>
            ) : null}
          </>
        )}
      </CardContent>
    </Card>
  );
}
