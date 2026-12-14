import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { env } from "@/config/env";
import { isSupportedLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";
import { CategoryDirectoryView } from "@/features/categories/components/category-directory-view";
import { STATE_CATEGORIES } from "@/features/categories/data/category-registry";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const resolved = isSupportedLocale(locale) ? locale : "hi";
  const dict = await getDictionary(resolved);

  return {
    title: dict.categoriesModule.stateJobsPageTitle,
    description: dict.categoriesModule.stateJobsPageDescription,
    alternates: {
      canonical: `/${resolved}/state-jobs`,
      languages: { hi: "/hi/state-jobs", en: "/en/state-jobs" },
    },
    openGraph: {
      title: `${dict.categoriesModule.stateJobsPageTitle} | ${dict.common.brandName}`,
      description: dict.categoriesModule.stateJobsPageDescription,
      url: `${env.appUrl}/${resolved}/state-jobs`,
      type: "website",
    },
  };
}

export default async function StateJobsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isSupportedLocale(locale)) {
    notFound();
  }

  const dict = await getDictionary(locale);

  const breadcrumbLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: dict.common.home, item: `${env.appUrl}/${locale}` },
      {
        "@type": "ListItem",
        position: 2,
        name: dict.categoriesModule.stateJobsPageTitle,
        item: `${env.appUrl}/${locale}/state-jobs`,
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbLd) }}
      />
      <CategoryDirectoryView
        locale={locale}
        dict={dict}
        title={dict.categoriesModule.stateJobsPageTitle}
        description={dict.categoriesModule.stateJobsPageDescription}
        categories={STATE_CATEGORIES}
      />
    </>
  );
}
