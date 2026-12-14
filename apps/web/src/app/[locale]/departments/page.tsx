import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { env } from "@/config/env";
import { isSupportedLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";
import { CategoryDirectoryView } from "@/features/categories/components/category-directory-view";
import { DEPARTMENT_CATEGORIES } from "@/features/categories/data/category-registry";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const resolved = isSupportedLocale(locale) ? locale : "hi";
  const dict = await getDictionary(resolved);

  return {
    title: dict.categoriesModule.departmentsPageTitle,
    description: dict.categoriesModule.departmentsPageDescription,
    alternates: {
      canonical: `/${resolved}/departments`,
      languages: { hi: "/hi/departments", en: "/en/departments" },
    },
    openGraph: {
      title: `${dict.categoriesModule.departmentsPageTitle} | ${dict.common.brandName}`,
      description: dict.categoriesModule.departmentsPageDescription,
      url: `${env.appUrl}/${resolved}/departments`,
      type: "website",
    },
  };
}

export default async function DepartmentsPage({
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
        name: dict.categoriesModule.departmentsPageTitle,
        item: `${env.appUrl}/${locale}/departments`,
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
        title={dict.categoriesModule.departmentsPageTitle}
        description={dict.categoriesModule.departmentsPageDescription}
        categories={DEPARTMENT_CATEGORIES}
      />
    </>
  );
}
