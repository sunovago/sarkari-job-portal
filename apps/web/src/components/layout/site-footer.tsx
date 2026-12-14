import Link from "next/link";
import { brandConfig } from "@/config/brand";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/get-dictionary";
import { ResponsiveAdSlot } from "@/components/ads/ad-slot";
import { Separator } from "@/components/ui/separator";

interface SiteFooterProps {
  locale: Locale;
  dict: Dictionary;
}

export function SiteFooter({ locale, dict }: SiteFooterProps) {
  const importantLinks = [
    { href: `/${locale}/latest-jobs`, label: dict.nav.latestJobs },
    { href: `/${locale}/results`, label: dict.nav.results },
    { href: `/${locale}/admit-cards`, label: dict.nav.admitCards },
    { href: `/${locale}/answer-keys`, label: dict.nav.answerKeys },
    { href: `/${locale}#important-info`, label: dict.nav.updates },
  ];

  const categoryLinks = [
    { href: `/${locale}/qualification`, label: dict.categoriesModule.qualificationPageTitle },
    { href: `/${locale}/state-jobs`, label: dict.categoriesModule.stateJobsPageTitle },
    { href: `/${locale}/departments`, label: dict.categoriesModule.departmentsPageTitle },
    { href: `/${locale}/exams`, label: dict.categoriesModule.examsPageTitle },
    { href: `/${locale}/search`, label: dict.searchModule.pageTitle },
  ];

  return (
    <footer className="border-t bg-muted/40 pt-8 pb-10 text-sm text-muted-foreground">
      <div className="container space-y-8">
        <ResponsiveAdSlot
          pageType="ALL"
          position="FOOTER"
          locale={locale}
          fallbackLabel={dict.common.advertisementSlot}
        />

        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-2.5">
            <h2 className="text-sm font-bold uppercase tracking-wide text-foreground">
              {dict.footer.aboutTitle}
            </h2>
            <p className="leading-relaxed">{dict.footer.aboutText}</p>
          </div>

          <div className="space-y-2.5">
            <h2 className="text-sm font-bold uppercase tracking-wide text-foreground">
              {dict.footer.importantLinksTitle}
            </h2>
            <ul className="space-y-1.5">
              {importantLinks.map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className="hover:text-foreground hover:underline">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="space-y-2.5">
            <h2 className="text-sm font-bold uppercase tracking-wide text-foreground">
              {dict.footer.categoriesTitle}
            </h2>
            <ul className="space-y-1.5">
              {categoryLinks.map((item) => (
                <li key={item.label}>
                  <Link href={item.href} className="hover:text-foreground hover:underline">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="space-y-2.5">
            <h2 className="text-sm font-bold uppercase tracking-wide text-foreground">
              {dict.footer.legalContactTitle}
            </h2>
            <ul className="space-y-1.5">
              <li>
                <span className="font-medium text-foreground">{dict.footer.contactLabel}: </span>
                <span>{brandConfig.contactEmail}</span>
              </li>
              <li>
                <Link
                  href={`/${locale}/privacy-policy`}
                  className="hover:text-foreground hover:underline"
                >
                  {dict.footer.privacyPolicy}
                </Link>
              </li>
              <li>
                <Link
                  href={`/${locale}/terms-and-conditions`}
                  className="hover:text-foreground hover:underline"
                >
                  {dict.footer.termsConditions}
                </Link>
              </li>
              <li>
                <Link
                  href={`/${locale}/disclaimer`}
                  className="hover:text-foreground hover:underline"
                >
                  {locale === "hi" ? "अस्वीकरण (Disclaimer)" : "Disclaimer"}
                </Link>
              </li>
              <li>
                <Link
                  href={`/${locale}/cookie-policy`}
                  className="hover:text-foreground hover:underline"
                >
                  {locale === "hi" ? "कुकी नीति (Cookie Policy)" : "Cookie Policy"}
                </Link>
              </li>
              <li>
                <Link
                  href={`/${locale}/about-us`}
                  className="hover:text-foreground hover:underline"
                >
                  {locale === "hi" ? "हमारे बारे में (About Us)" : "About Us"}
                </Link>
              </li>
              <li>
                <Link
                  href={`/${locale}/contact-us`}
                  className="hover:text-foreground hover:underline"
                >
                  {locale === "hi" ? "संपर्क करें (Contact Us)" : "Contact Us"}
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <Separator />

        <div id="disclaimer-section" className="space-y-2">
          <p className="text-xs leading-relaxed">
            <strong className="text-foreground">{dict.footer.disclaimerTitle}: </strong>
            {dict.footer.disclaimer}
          </p>
          <p className="text-xs">{dict.footer.copyright}</p>
        </div>
      </div>
    </footer>
  );
}
