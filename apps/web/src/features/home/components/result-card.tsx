import Link from "next/link";
import { ArrowRight, Building2, Calendar } from "lucide-react";
import type { ResultSummary } from "@sarkari/shared";
import type { Dictionary } from "@/i18n/get-dictionary";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";

interface ResultCardProps {
  result: ResultSummary;
  dict: Dictionary;
}

const RESULT_BADGE_VARIANTS = {
  declared: "success",
  updated: "info",
  revised: "warning",
} as const;

export function ResultCard({ result, dict }: ResultCardProps) {
  return (
    <Card className="flex h-full flex-col justify-between">
      <CardHeader className="space-y-2">
        <div className="flex items-start justify-between gap-2">
          <Badge variant={RESULT_BADGE_VARIANTS[result.status]}>
            {dict.results.status[result.status]}
          </Badge>
        </div>
        <CardTitle>{result.examName}</CardTitle>
        <p className="flex items-center gap-1.5 text-sm text-muted-foreground">
          <Building2 className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{result.department}</span>
        </p>
      </CardHeader>

      <CardContent className="text-xs text-muted-foreground sm:text-sm">
        <p className="flex items-center gap-1.5">
          <Calendar className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>
            {dict.results.publishedLabel}: {result.publishedAt}
          </span>
        </p>
      </CardContent>

      <CardFooter>
        <Link
          href={result.href}
          className="inline-flex items-center gap-1 text-sm font-semibold text-primary hover:underline"
        >
          <span>{dict.common.viewResult}</span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </CardFooter>
    </Card>
  );
}
