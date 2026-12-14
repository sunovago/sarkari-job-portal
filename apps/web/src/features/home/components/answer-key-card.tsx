import Link from "next/link";
import { Calendar, ExternalLink } from "lucide-react";
import type { AnswerKeySummary } from "@sarkari/shared";
import type { Dictionary } from "@/i18n/get-dictionary";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";

interface AnswerKeyCardProps {
  answerKey: AnswerKeySummary;
  dict: Dictionary;
}

export function AnswerKeyCard({ answerKey, dict }: AnswerKeyCardProps) {
  return (
    <Card className="flex h-full flex-col justify-between">
      <CardHeader className="space-y-2">
        <div className="flex items-start justify-between gap-2">
          <Badge variant={answerKey.answerKeyType === "final" ? "success" : "info"}>
            {dict.answerKeys.types[answerKey.answerKeyType]}
          </Badge>
        </div>
        <CardTitle>{answerKey.examName}</CardTitle>
      </CardHeader>

      <CardContent className="text-xs text-muted-foreground sm:text-sm">
        <p className="flex items-center gap-1.5">
          <Calendar className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>
            {dict.answerKeys.publishedLabel}: {answerKey.publishedAt}
          </span>
        </p>
      </CardContent>

      <CardFooter>
        <Link
          href={answerKey.officialHref}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline"
        >
          <span>{dict.common.officialLink}</span>
          <ExternalLink className="h-4 w-4" aria-hidden="true" />
        </Link>
      </CardFooter>
    </Card>
  );
}
