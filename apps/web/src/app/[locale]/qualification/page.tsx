import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { env } from "@/config/env";
import { isSupportedLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";
import { CategoryDirectoryView } from "@/features/categories/components/category-directory-view";
import {
  EMPLOYMENT_TYPE_CATEGORIES,
  QUALIFICATION_CATEGORIES,
} from "@/features/categories/data/category-registry";
import { CategoryCard } from "@/features/categories/components/category-card";
import { SectionHeading } from "@/components/ui/section-heading";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const resolved = isSupportedLocale(locale) ? locale : "hi";
  const dict = await getDictionary(resolved);

  return {
    title: dict.categoriesModule.qualificationPageTitle,
    description: dict.categoriesModule.qualificationPageDescription,
    alternates: {
      canonical: `/${resolved}/qualification`,
      languages: { hi: "/hi/qualification", en: "/en/qualification" },
    },
    openGraph: {
      title: `${dict.categoriesModule.qualificationPageTitle} | ${dict.common.brandName}`,
      description: dict.categoriesModule.qualificationPageDescription,
      url: `${env.appUrl}/${resolved}/qualification`,
      type: "website",
    },
  };
}

export default async function QualificationPage({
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
        name: dict.categoriesModule.qualificationPageTitle,
        item: `${env.appUrl}/${locale}/qualification`,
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
        title={dict.categoriesModule.qualificationPageTitle}
        description={dict.categoriesModule.qualificationPageDescription}
        categories={QUALIFICATION_CATEGORIES.map((cat) => ({
          ...cat,
        }))}
        extraSection={
          <section className="space-y-4 pt-4">
            <SectionHeading title={dict.categoriesModule.employmentTypesTitle} />
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {EMPLOYMENT_TYPE_CATEGORIES.map((emp) => (
                <CategoryCard key={emp.id} category={emp} locale={locale} dict={dict} />
              ))}
            </div>
          </section>
        }
      />
    </>
  );
}
