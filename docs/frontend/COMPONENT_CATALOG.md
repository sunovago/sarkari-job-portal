# Component Catalog

## Layout Components (`apps/web/src/components/layout/`)
- `AnnouncementBar`: Top independent-portal notice strip.
- `SiteHeader`: Sticky header with `BrandLogo`, desktop `<nav>`, search link, `LanguageSwitcher`, `ThemeToggle`, and `MobileNav`.
- `MobileNav`: Client drawer with `Escape` key dismissal and focus restoration.
- `SiteFooter`: 4-column responsive footer (About, Important Links, Categories, Contact & Policies) + Disclaimer + Footer `AdPlaceholder`.
- `BackToTop`: Scroll-triggered button respecting `prefers-reduced-motion`.

## Shared Components (`apps/web/src/components/shared/`)
- `BrandMark` & `BrandLogo`: Original geometric SVG emblem and text lockup.
- `AdPlaceholder`: Non-advertising reserved containers (`header`, `content`, `sidebar`, `footer`).
- `LanguageSwitcher`: Cookie-persisted `/hi` <-> `/en` route switcher.
- `ThemeToggle` & `ThemeProvider`: `next-themes` light/dark/system switcher.
- `LoadingState`, `SectionSkeleton`, `EmptyState`, `ErrorState`, `OfflineState`, `NotFoundState`.

## Feature Components (`apps/web/src/features/home/components/`)
- `HeroSearchSection`, `SearchBar` (IME-safe Enter submit, clear button, status live region)
- `QuickNavigationSection`
- `LatestJobsSection`, `JobCard`
- `LatestResultsSection`, `ResultCard`
- `AdmitCardsSection`, `AdmitCardItem`
- `AnswerKeysSection`, `AnswerKeyCard`
- `PopularCategoriesSection`
- `ImportantInfoSection`
- `HomeSidebar`
