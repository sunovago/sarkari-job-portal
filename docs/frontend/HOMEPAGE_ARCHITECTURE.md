# Homepage Architecture (Phase 2)

## 1. Composition (`apps/web/src/app/[locale]/page.tsx`)
The homepage is a React Server Component composed of modular feature sections in `apps/web/src/features/home/components/`:

1. **Header Ad Placeholder** (`AdPlaceholder placement="header"`)
2. **Hero & Search Section** (`HeroSearchSection` + client `SearchBar`)
3. **Quick Navigation** (`QuickNavigationSection` — 4 cards: Latest Jobs, Results, Admit Cards, Answer Keys)
4. **Content Ad Placeholder** (`AdPlaceholder placement="content"`)
5. **Two-Column Content + Sidebar Grid (`lg:grid-cols-[minmax(0,1fr)_320px]`):**
   - **Main Column:**
     - `LatestJobsSection` (`JobCard` / `EmptyState`)
     - `LatestResultsSection` (`ResultCard` / `EmptyState`)
     - `AdmitCardsSection` (`AdmitCardItem` / `EmptyState`)
     - `AnswerKeysSection` (`AnswerKeyCard` / `EmptyState`)
     - `PopularCategoriesSection` (8 sector cards)
     - `ImportantInfoSection` (4 notice blocks)
   - **Sidebar (`HomeSidebar`):**
     - Popular Categories chips
     - Important Quick Links
     - Sidebar Ad Placeholder (`AdPlaceholder placement="sidebar"`)

## 2. Data Honesty Policy
In Phase 2, no recruitment/result/admit-card/answer-key backend APIs exist yet. All list sections receive `[]` and render localized `EmptyState` messages rather than fabricated records.
