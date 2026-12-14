import type { CategoryItem } from "@sarkari/shared";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/get-dictionary";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { CategoryCard } from "@/features/categories/components/category-card";

interface CategoryDirectoryViewProps {
  locale: Locale;
  dict: Dictionary;
  title: string;
  description: string;
  categories: CategoryItem[];
  extraSection?: React.ReactNode;
}

export function CategoryDirectoryView({
  locale,
  dict,
  title,
  description,
  categories,
  extraSection,
}: CategoryDirectoryViewProps) {
  return (
    <div className="container space-y-8 py-8 sm:py-10">
      <div className="space-y-3 border-b pb-5">
        <Breadcrumb
          ariaLabel={dict.common.breadcrumbLabel}
          items={[{ label: dict.common.home, href: `/${locale}` }, { label: title }]}
        />
        <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">{title}</h1>
        <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">
          {description}
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {categories.map((cat) => (
          <CategoryCard key={cat.id} category={cat} locale={locale} dict={dict} />
        ))}
      </div>

      {extraSection}
    </div>
  );
}
