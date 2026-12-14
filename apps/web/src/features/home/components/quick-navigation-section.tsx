import Link from "next/link";
import { Award, Briefcase, FileCheck2, KeyRound } from "lucide-react";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/get-dictionary";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

interface QuickNavigationSectionProps {
  locale: Locale;
  dict: Dictionary;
}

export function QuickNavigationSection({ locale, dict }: QuickNavigationSectionProps) {
  const cards = [
    {
      href: `/${locale}/latest-jobs`,
      title: dict.nav.latestJobs,
      description: dict.quickNav.latestJobsDesc,
      icon: Briefcase,
    },
    {
      href: `/${locale}/results`,
      title: dict.nav.results,
      description: dict.quickNav.resultsDesc,
      icon: Award,
    },
    {
      href: `/${locale}/admit-cards`,
      title: dict.nav.admitCards,
      description: dict.quickNav.admitCardsDesc,
      icon: FileCheck2,
    },
    {
      href: `/${locale}/answer-keys`,
      title: dict.nav.answerKeys,
      description: dict.quickNav.answerKeysDesc,
      icon: KeyRound,
    },
  ];

  return (
    <section aria-labelledby="quick-nav-heading" className="space-y-4">
      <h2 id="quick-nav-heading" className="sr-only">
        {dict.quickNav.sectionTitle}
      </h2>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <Link key={card.href} href={card.href} className="group block no-underline">
              <Card className="h-full transition-colors group-hover:border-primary/60 group-hover:bg-muted/30">
                <CardHeader className="space-y-2.5">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <CardTitle className="group-hover:text-primary">{card.title}</CardTitle>
                  <CardDescription className="leading-relaxed">{card.description}</CardDescription>
                </CardHeader>
              </Card>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
