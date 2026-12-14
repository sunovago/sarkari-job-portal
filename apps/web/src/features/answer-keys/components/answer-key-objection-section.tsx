import { ExternalLink, MessageSquareWarning } from "lucide-react";
import type { AnswerKeyDetail } from "@sarkari/shared";
import type { Dictionary } from "@/i18n/get-dictionary";
import { SAFE_EXTERNAL_LINK_PROPS, sanitizeExternalUrl } from "@/lib/url-safety";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface AnswerKeyObjectionSectionProps {
  answerKey: AnswerKeyDetail;
  dict: Dictionary;
}

export function AnswerKeyObjectionSection({ answerKey, dict }: AnswerKeyObjectionSectionProps) {
  const safeObjectionUrl = sanitizeExternalUrl(answerKey.objectionUrl);
  const hasAny =
    Boolean(safeObjectionUrl) ||
    Boolean(answerKey.objectionEndDate) ||
    Boolean(answerKey.objectionFee) ||
    answerKey.objectionInstructions.length > 0 ||
    answerKey.objectionRequiredDocuments.length > 0;

  if (!hasAny) {
    return null;
  }

  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex items-center gap-2">
          <MessageSquareWarning className="h-5 w-5 text-primary" aria-hidden="true" />
          <CardTitle>{dict.answerKeysModule.detail.objectionTitle}</CardTitle>
        </div>
      </CardHeader>
      <CardContent className="space-y-4 text-sm">
        {answerKey.objectionEndDate ? (
          <p>
            <strong className="text-foreground">
              {dict.answerKeysModule.detail.objectionEnd}:{" "}
            </strong>
            <span>{answerKey.objectionEndDate}</span>
          </p>
        ) : null}

        {answerKey.objectionFee ? (
          <p>
            <strong className="text-foreground">
              {dict.answerKeysModule.detail.objectionFeeLabel}:{" "}
            </strong>
            <span>{answerKey.objectionFee}</span>
          </p>
        ) : null}

        {answerKey.objectionInstructions.length > 0 ? (
          <ol className="list-decimal space-y-1 pl-5 text-muted-foreground">
            {answerKey.objectionInstructions.map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ol>
        ) : null}

        {answerKey.objectionRequiredDocuments.length > 0 ? (
          <div className="space-y-1.5">
            <h4 className="font-semibold">{dict.answerKeysModule.detail.objectionDocsLabel}</h4>
            <ul className="list-disc space-y-1 pl-5 text-muted-foreground">
              {answerKey.objectionRequiredDocuments.map((doc) => (
                <li key={doc}>{doc}</li>
              ))}
            </ul>
          </div>
        ) : null}

        {safeObjectionUrl ? (
          <div>
            <a
              href={safeObjectionUrl}
              {...SAFE_EXTERNAL_LINK_PROPS}
              className="inline-flex items-center gap-1.5 rounded-md bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
            >
              <span>{dict.answerKeysModule.detail.raiseObjection}</span>
              <ExternalLink className="h-4 w-4" aria-hidden="true" />
            </a>
          </div>
        ) : null}
      </CardContent>
    </Card>
  );
}
