import {
  BookOpen,
  Building,
  Landmark,
  Layers,
  Shield,
  ShieldAlert,
  Train,
  UserCheck,
} from "lucide-react";
import Link from "next/link";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/get-dictionary";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { SectionHeading } from "@/components/ui/section-heading";

interface PopularCategoriesSectionProps {
  locale: Locale;
  dict: Dictionary;
}

export function PopularCategoriesSection({ locale, dict }: PopularCategoriesSectionProps) {
  const categories = [
    { key: "ssc", slug: "ssc", icon: UserCheck, data: dict.categories.items.ssc },
    { key: "railway", slug: "railway", icon: Train, data: dict.categories.items.railway },
    { key: "banking", slug: "banking", icon: Landmark, data: dict.categories.items.banking },
    { key: "upsc", slug: "upsc", icon: Building, data: dict.categories.items.upsc },
    { key: "stateGovt", slug: "state-level-examinations", icon: Layers, data: dict.categories.items.stateGovt },
    { key: "police", slug: "police", icon: ShieldAlert, data: dict.categories.items.police },
    { key: "teaching", slug: "teaching", icon: BookOpen, data: dict.categories.items.teaching },
    { key: "defence", slug: "defence", icon: Shield, data: dict.categories.items.defence },
  ] as const;

  return (
    <section
      id="popular-categories"
      aria-labelledby="categories-heading"
      className="space-y-4 scroll-mt-20"
    >
      <SectionHeading
        id="categories-heading"
        title={dict.categories.sectionTitle}
        description={dict.categories.sectionDescription}
        actionLabel={dict.common.viewAll}
        actionHref={`/${locale}/exams`}
        icon={<Layers className="h-5 w-5" aria-hidden="true" />}
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {categories.map(({ key, slug, icon: Icon, data }) => (
          <Link
            key={key}
            href={`/${locale}/exams/${slug}`}
            aria-label={`${data.name} — ${dict.categories.exploreLabel}`}
            className="group block no-underline"
          >
            <Card className="h-full transition-colors group-hover:border-primary/60 group-hover:bg-muted/30">
              <CardHeader className="space-y-2">
                <div className="flex h-9 w-9 items-center justify-center rounded-md bg-primary/10 text-primary">
                  <Icon className="h-4 w-4" aria-hidden="true" />
                </div>
                <CardTitle className="text-base group-hover:text-primary">{data.name}</CardTitle>
                <CardDescription className="text-xs leading-relaxed">
                  {data.description}
                </CardDescription>
              </CardHeader>
            </Card>
          </Link>
        ))}
      </div>
    </section>
  );
}
