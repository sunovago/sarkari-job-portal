import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { env } from "@/config/env";
import { isSupportedLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";
import { CategoryDirectoryView } from "@/features/categories/components/category-directory-view";
import { EXAMINATION_CATEGORIES } from "@/features/categories/data/category-registry";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const resolved = isSupportedLocale(locale) ? locale : "hi";
  const dict = await getDictionary(resolved);

  return {
    title: dict.categoriesModule.examsPageTitle,
    description: dict.categoriesModule.examsPageDescription,
    alternates: {
      canonical: `/${resolved}/exams`,
      languages: { hi: "/hi/exams", en: "/en/exams" },
    },
    openGraph: {
      title: `${dict.categoriesModule.examsPageTitle} | ${dict.common.brandName}`,
      description: dict.categoriesModule.examsPageDescription,
      url: `${env.appUrl}/${resolved}/exams`,
      type: "website",
    },
  };
}

export default async function ExamsPage({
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
        name: dict.categoriesModule.examsPageTitle,
        item: `${env.appUrl}/${locale}/exams`,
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
        title={dict.categoriesModule.examsPageTitle}
        description={dict.categoriesModule.examsPageDescription}
        categories={EXAMINATION_CATEGORIES}
      />
    </>
  );
}
