import Link from "next/link";
import { ArrowRight, Layers } from "lucide-react";
import type { RelatedExaminationRef } from "@sarkari/shared";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/get-dictionary";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface RelatedExaminationsProps {
  items: (RelatedExaminationRef | null | undefined)[];
  locale: Locale;
  dict: Dictionary;
}

const MODULE_PATH_PREFIX: Record<RelatedExaminationRef["module"], string> = {
  job: "jobs",
  result: "results",
  admit_card: "admit-cards",
  answer_key: "answer-keys",
};

export function RelatedExaminations({ items, locale, dict }: RelatedExaminationsProps) {
  const validItems = items.filter((item): item is RelatedExaminationRef => Boolean(item));
  if (validItems.length === 0) {
    return null;
  }

  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex items-center gap-2">
          <Layers className="h-5 w-5 text-primary" aria-hidden="true" />
          <CardTitle>{dict.examCommon.relatedTitle}</CardTitle>
        </div>
      </CardHeader>
      <CardContent>
        <ul className="divide-y text-sm">
          {validItems.map((item) => {
            const href = `/${locale}/${MODULE_PATH_PREFIX[item.module]}/${encodeURIComponent(item.slug)}`;
            return (
              <li
                key={`${item.module}-${item.slug}`}
                className="flex flex-wrap items-center justify-between gap-2 py-3"
              >
                <div className="space-y-1">
                  <Badge variant="outline">{dict.examCommon.relatedModules[item.module]}</Badge>
                  <p className="font-medium text-foreground">{item.title}</p>
                </div>
                <Link
                  href={href}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline sm:text-sm"
                >
                  <span>{dict.common.viewDetails}</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </li>
            );
          })}
        </ul>
      </CardContent>
    </Card>
  );
}
