import { notFound } from "next/navigation";
import { AdConsentProvider, ConsentAwareAdLoader } from "@/components/ads/consent-context";
import { BackToTop } from "@/components/layout/back-to-top";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { SUPPORTED_LOCALES, isSupportedLocale, type Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";

export function generateStaticParams() {
  return SUPPORTED_LOCALES.map((locale) => ({ locale }));
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isSupportedLocale(locale)) {
    notFound();
  }

  const typedLocale: Locale = locale;
  const dict = await getDictionary(typedLocale);

  return (
    <AdConsentProvider>
      <div className="flex min-h-screen flex-col overflow-x-clip">
        <SiteHeader locale={typedLocale} dict={dict} />
        <main id="main-content" tabIndex={-1} className="flex-1">
          {children}
        </main>
        <SiteFooter locale={typedLocale} dict={dict} />
        <BackToTop label={dict.common.backToTop} />
        <ConsentAwareAdLoader />
      </div>
    </AdConsentProvider>
  );
}
