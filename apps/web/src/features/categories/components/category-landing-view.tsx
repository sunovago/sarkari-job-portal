import Link from "next/link";
import { Layers, Search } from "lucide-react";
import type { CategoryContentResponse, CategoryItem } from "@sarkari/shared";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/get-dictionary";
import { EmptyState } from "@/components/shared/status-state";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { Button } from "@/components/ui/button";
import { SectionHeading } from "@/components/ui/section-heading";
import { AdmitCardCard } from "@/features/admit-cards/components/admit-card-card";
import { AnswerKeyCard } from "@/features/answer-keys/components/answer-key-card";
import { CategoryCard } from "@/features/categories/components/category-card";
import { CategoryIcon } from "@/features/categories/components/category-icon";
import {
  ALL_CATEGORIES,
  getCategoryRoutePath,
  getChildCategories,
  getRelatedCategories,
} from "@/features/categories/data/category-registry";
import { JobCard } from "@/features/jobs/components/job-card";
import { ResultCard } from "@/features/results/components/result-card";

interface CategoryLandingViewProps {
  locale: Locale;
  dict: Dictionary;
  category: CategoryItem;
  parentSectionLabel: string;
  parentSectionHref: string;
  content: CategoryContentResponse;
}

export function CategoryLandingView({
  locale,
  dict,
  category,
  parentSectionLabel,
  parentSectionHref,
  content,
}: CategoryLandingViewProps) {
  const title = category.localizedName[locale];
  const description = category.localizedDescription[locale];
  const parentCategory = category.parentId
    ? ALL_CATEGORIES.find((c) => c.id === category.parentId)
    : undefined;
  const childCategories = getChildCategories(category.id);
  const relatedCategories = getRelatedCategories(category, 6);

  const hasAnyContent =
    content.jobs.length > 0 ||
    content.results.length > 0 ||
    content.admitCards.length > 0 ||
    content.answerKeys.length > 0;

  return (
    <div className="container space-y-8 py-8 sm:py-10">
      <div className="space-y-4 border-b pb-6">
        <Breadcrumb
          ariaLabel={dict.common.breadcrumbLabel}
          items={[
            { label: dict.common.home, href: `/${locale}` },
            { label: parentSectionLabel, href: parentSectionHref },
            { label: title },
          ]}
        />

        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <CategoryIcon name={category.icon} className="h-6 w-6" />
            </div>
            <div className="space-y-1.5">
              {parentCategory ? (
                <p className="text-xs text-muted-foreground">
                  {dict.categoriesModule.parentCategoryLabel}:{" "}
                  <Link
                    href={getCategoryRoutePath(locale, parentCategory)}
                    className="font-medium text-primary hover:underline"
                  >
                    {parentCategory.localizedName[locale]}
                  </Link>
                </p>
              ) : null}
              <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
                {title}
              </h1>
              <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">
                {description}
              </p>
            </div>
          </div>

          <Link href={`/${locale}/search?q=${encodeURIComponent(category.name)}`}>
            <Button variant="outline" className="gap-1.5">
              <Search className="h-4 w-4" aria-hidden="true" />
              <span>{dict.searchModule.pageTitle}</span>
            </Button>
          </Link>
        </div>
      </div>

      {childCategories.length > 0 ? (
        <section aria-labelledby="child-categories-heading" className="space-y-4">
          <SectionHeading
            id="child-categories-heading"
            title={dict.categoriesModule.subCategoriesTitle}
            icon={<Layers className="h-5 w-5" aria-hidden="true" />}
          />
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {childCategories.map((child) => (
              <CategoryCard key={child.id} category={child} locale={locale} dict={dict} />
            ))}
          </div>
        </section>
      ) : null}

      {!hasAnyContent ? (
        <EmptyState
          title={dict.categoriesModule.categoryEmptyContentTitle}
          description={dict.categoriesModule.categoryEmptyContentDescription}
          icon={<Layers className="h-5 w-5" aria-hidden="true" />}
        />
      ) : (
        <div className="space-y-10">
          {content.jobs.length > 0 ? (
            <section className="space-y-4">
              <SectionHeading title={dict.jobs.sectionTitle} />
              <div className="grid gap-4 sm:grid-cols-2">
                {content.jobs.map((job) => (
                  <JobCard key={job.id} job={job} locale={locale} dict={dict} />
                ))}
              </div>
            </section>
          ) : null}

          {content.results.length > 0 ? (
            <section className="space-y-4">
              <SectionHeading title={dict.results.sectionTitle} />
              <div className="grid gap-4 sm:grid-cols-2">
                {content.results.map((res) => (
                  <ResultCard key={res.id} result={res} locale={locale} dict={dict} />
                ))}
              </div>
            </section>
          ) : null}

          {content.admitCards.length > 0 ? (
            <section className="space-y-4">
              <SectionHeading title={dict.admitCards.sectionTitle} />
              <div className="grid gap-4 sm:grid-cols-2">
                {content.admitCards.map((ac) => (
                  <AdmitCardCard key={ac.id} admitCard={ac} locale={locale} dict={dict} />
                ))}
              </div>
            </section>
          ) : null}

          {content.answerKeys.length > 0 ? (
            <section className="space-y-4">
              <SectionHeading title={dict.answerKeys.sectionTitle} />
              <div className="grid gap-4 sm:grid-cols-2">
                {content.answerKeys.map((ak) => (
                  <AnswerKeyCard key={ak.id} answerKey={ak} locale={locale} dict={dict} />
                ))}
              </div>
            </section>
          ) : null}
        </div>
      )}

      {relatedCategories.length > 0 ? (
        <section aria-labelledby="related-categories-heading" className="space-y-4">
          <SectionHeading
            id="related-categories-heading"
            title={dict.categoriesModule.relatedCategoriesTitle}
          />
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {relatedCategories.map((rel) => (
              <CategoryCard key={rel.id} category={rel} locale={locale} dict={dict} />
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}
