import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/get-dictionary";
import { ResponsiveAdSlot } from "@/components/ads/ad-slot";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface HomeSidebarProps {
  locale: Locale;
  dict: Dictionary;
}

export function HomeSidebar({ locale, dict }: HomeSidebarProps) {
  const categoryList = [
    dict.categories.items.ssc.name,
    dict.categories.items.railway.name,
    dict.categories.items.banking.name,
    dict.categories.items.upsc.name,
    dict.categories.items.stateGovt.name,
    dict.categories.items.police.name,
    dict.categories.items.teaching.name,
    dict.categories.items.defence.name,
  ];

  const quickLinks = [
    { href: `/${locale}/latest-jobs`, label: dict.sidebar.links.latestNotifications },
    { href: `/${locale}/results`, label: dict.sidebar.links.declaredResults },
    { href: `/${locale}/admit-cards`, label: dict.sidebar.links.upcomingAdmitCards },
    { href: `/${locale}/answer-keys`, label: dict.sidebar.links.officialAnswerKeys },
    { href: `/${locale}#disclaimer-section`, label: dict.sidebar.links.disclaimerNote },
  ];

  return (
    <aside aria-label={dict.sidebar.importantLinksTitle} className="space-y-6">
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base">{dict.sidebar.popularCategoriesTitle}</CardTitle>
        </CardHeader>
        <CardContent>
          <ul className="flex flex-wrap gap-2">
            {categoryList.map((name) => (
              <li key={name}>
                <Link
                  href={`/${locale}#popular-categories`}
                  className="inline-flex items-center rounded-md border bg-secondary/50 px-2.5 py-1 text-xs font-medium text-secondary-foreground transition-colors hover:bg-primary hover:text-primary-foreground"
                >
                  {name}
                </Link>
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base">{dict.sidebar.importantLinksTitle}</CardTitle>
        </CardHeader>
        <CardContent>
          <ul className="divide-y text-sm">
            {quickLinks.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className="flex items-center justify-between py-2.5 text-muted-foreground transition-colors hover:text-primary"
                >
                  <span>{link.label}</span>
                  <ArrowRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                </Link>
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>

      <ResponsiveAdSlot
        pageType="HOMEPAGE"
        position="SIDEBAR_TOP"
        locale={locale}
        fallbackLabel={dict.common.advertisementSlot}
      />
    </aside>
  );
}
