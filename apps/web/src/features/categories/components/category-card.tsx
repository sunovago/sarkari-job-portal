import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { CategoryItem } from "@sarkari/shared";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/get-dictionary";
import { Card, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { CategoryIcon } from "@/features/categories/components/category-icon";
import { getCategoryRoutePath } from "@/features/categories/data/category-registry";

interface CategoryCardProps {
  category: CategoryItem;
  locale: Locale;
  dict: Dictionary;
  hrefOverride?: string;
}

export function CategoryCard({ category, locale, dict, hrefOverride }: CategoryCardProps) {
  const href = hrefOverride ?? getCategoryRoutePath(locale, category);
  const title = category.localizedName[locale];
  const description = category.localizedDescription[locale];

  return (
    <Link href={href} className="group block h-full no-underline">
      <Card className="flex h-full flex-col justify-between transition-colors group-hover:border-primary/60 group-hover:bg-muted/30">
        <CardHeader className="space-y-2.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <CategoryIcon name={category.icon} />
          </div>
          <CardTitle className="text-base group-hover:text-primary">{title}</CardTitle>
          <CardDescription className="text-xs leading-relaxed sm:text-sm">
            {description}
          </CardDescription>
        </CardHeader>
        <CardFooter>
          <span className="inline-flex items-center gap-1 text-xs font-semibold text-primary group-hover:underline sm:text-sm">
            <span>{dict.categoriesModule.browseCategory}</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </span>
        </CardFooter>
      </Card>
    </Link>
  );
}
