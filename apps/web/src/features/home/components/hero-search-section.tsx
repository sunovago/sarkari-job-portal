import { Badge } from "@/components/ui/badge";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/get-dictionary";
import { SearchBar } from "@/features/home/components/search-bar";

interface HeroSearchSectionProps {
  locale: Locale;
  dict: Dictionary;
}

export function HeroSearchSection({ locale, dict }: HeroSearchSectionProps) {
  return (
    <section
      aria-labelledby="hero-heading"
      className="border-b bg-gradient-to-b from-primary/5 via-background to-background py-10 sm:py-14"
    >
      <div className="container space-y-5">
        <Badge variant="secondary">{dict.hero.badge}</Badge>
        <div className="max-w-3xl space-y-3">
          <h1
            id="hero-heading"
            className="text-2xl font-bold leading-tight tracking-tight text-foreground sm:text-4xl"
          >
            {dict.hero.title}
          </h1>
          <p className="text-sm leading-relaxed text-muted-foreground sm:text-lg">
            {dict.hero.subtitle}
          </p>
        </div>

        <SearchBar
          locale={locale}
          label={dict.hero.searchLabel}
          placeholder={dict.hero.searchPlaceholder}
          submitLabel={dict.hero.searchButton}
          clearLabel={dict.hero.clearSearch}
          loadingLabel={dict.hero.searchLoading}
          emptyLabel={dict.hero.searchEmpty}
          pendingApiLabel={dict.hero.searchPendingApi}
          errorLabel={dict.hero.searchError}
        />
      </div>
    </section>
  );
}
