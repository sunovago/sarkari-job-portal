import Link from "next/link";
import { Search } from "lucide-react";
import type { Dictionary } from "@/i18n/get-dictionary";
import type { Locale } from "@/i18n/config";
import { BrandLogo } from "@/components/shared/brand-logo";
import { LanguageSwitcher } from "@/components/shared/language-switcher";
import { ThemeToggle } from "@/components/shared/theme-toggle";
import { MobileNav, type NavItem } from "@/components/layout/mobile-nav";
import { AnnouncementBar } from "@/components/layout/announcement-bar";

interface SiteHeaderProps {
  locale: Locale;
  dict: Dictionary;
}

export function SiteHeader({ locale, dict }: SiteHeaderProps) {
  const navItems: NavItem[] = [
    { href: `/${locale}`, label: dict.nav.home, isCurrent: true },
    { href: `/${locale}/latest-jobs`, label: dict.nav.latestJobs },
    { href: `/${locale}/jobs`, label: dict.jobsModule.allJobsPageTitle },
    { href: `/${locale}/results`, label: dict.nav.results },
    { href: `/${locale}/admit-cards`, label: dict.nav.admitCards },
    { href: `/${locale}/answer-keys`, label: dict.nav.answerKeys },
  ];

  return (
    <>
      <AnnouncementBar badge={dict.announcement.badge} text={dict.announcement.text} />
      <header className="sticky top-0 z-50 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/85">
        <a href="#main-content" className="skip-link">
          {dict.common.skipToContent}
        </a>
        <div className="container relative flex h-16 items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-5">
            <BrandLogo
              href={`/${locale}`}
              name={dict.common.brandName}
              tagline={dict.common.brandTagline}
            />

            <nav aria-label={dict.nav.primaryLabel} className="hidden lg:block">
              <ul className="flex items-center gap-0.5">
                {navItems.map((item) => (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      aria-current={item.isCurrent ? "page" : undefined}
                      className="whitespace-nowrap rounded-md px-2.5 py-2 text-sm font-medium transition-colors hover:bg-muted aria-[current=page]:bg-primary/10 aria-[current=page]:text-primary aria-[current=page]:underline aria-[current=page]:underline-offset-4"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          </div>

          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            <Link
              href={`/${locale}/search`}
              aria-label={dict.common.search}
              className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-input bg-background text-foreground transition-colors hover:bg-muted"
            >
              <Search className="h-4 w-4" aria-hidden="true" />
            </Link>
            <LanguageSwitcher currentLocale={locale} label={dict.common.switchLanguage} />
            <ThemeToggle label={dict.common.toggleTheme} />
            <MobileNav
              items={navItems}
              menuLabel={dict.common.menu}
              closeLabel={dict.common.closeMenu}
              navLabel={dict.nav.mobileLabel}
            />
          </div>
        </div>
      </header>
    </>
  );
}
