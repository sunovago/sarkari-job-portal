import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { env } from "@/config/env";
import { isSupportedLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";
import { isValidSlug } from "@/lib/url-safety";
import { CategoryLandingView } from "@/features/categories/components/category-landing-view";
import { getCategoryByTypeAndSlug } from "@/features/categories/data/category-registry";
import { fetchCategoryContent } from "@/services/categories.service";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { locale, slug } = await params;
  const resolved = isSupportedLocale(locale) ? locale : "hi";
  const dict = await getDictionary(resolved);
  const category = isValidSlug(slug) ? getCategoryByTypeAndSlug("DEPARTMENT", slug) : undefined;

  if (!category) {
    return { title: dict.categoriesModule.notFoundTitle, robots: { index: false, follow: false } };
  }

  return {
    title: category.localizedName[resolved],
    description: category.localizedDescription[resolved],
    alternates: {
      canonical: `/${resolved}/departments/${category.slug}`,
      languages: {
        hi: `/hi/departments/${category.slug}`,
        en: `/en/departments/${category.slug}`,
      },
    },
  };
}

export default async function DepartmentDetailPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  if (!isSupportedLocale(locale) || !isValidSlug(slug)) {
    notFound();
  }

  const category = getCategoryByTypeAndSlug("DEPARTMENT", slug);
  if (!category) {
    notFound();
  }

  const dict = await getDictionary(locale);
  const contentResult = await fetchCategoryContent(slug, locale);

  const breadcrumbLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: dict.common.home, item: `${env.appUrl}/${locale}` },
      {
        "@type": "ListItem",
        position: 2,
        name: dict.categoriesModule.departmentsPageTitle,
        item: `${env.appUrl}/${locale}/departments`,
      },
      {
        "@type": "ListItem",
        position: 3,
        name: category.localizedName[locale],
        item: `${env.appUrl}/${locale}/departments/${category.slug}`,
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbLd) }}
      />
      <CategoryLandingView
        locale={locale}
        dict={dict}
        category={category}
        parentSectionLabel={dict.categoriesModule.departmentsPageTitle}
        parentSectionHref={`/${locale}/departments`}
        content={contentResult.data}
      />
    </>
  );
}
