# Design System (Phase 2)

## 1. Brand Identity
- **Configurable Brand:** `apps/web/src/config/brand.ts` (`brandConfig`) reads `NEXT_PUBLIC_APP_NAME` from environment configuration.
- **Visual Mark:** Original rising-sun + open-book geometric SVG in `apps/web/src/components/shared/brand-logo.tsx` and `apps/web/src/app/icon.svg`. No official government logos or third-party marks are used.

## 2. Color Tokens & Themes
Defined in `apps/web/src/styles/globals.css` with automatic `light` and `dark` mode support via `next-themes`:
- `--primary`: Deep indigo (`224 64% 33%` light / `217 91% 62%` dark)
- `--accent`: Warm saffron (`21 90% 48%` light / `24 94% 56%` dark)
- `--background`, `--card`, `--secondary`, `--muted`, `--destructive`, `--border`, `--ring`
- Global `:focus-visible` 2px outline with `outline-offset: 2px` and `@media (prefers-reduced-motion: reduce)` overrides.

## 3. Typography
- `Inter` (Latin) and `Noto Sans Devanagari` (Hindi) loaded via `next/font/google` in `apps/web/src/app/layout.tsx`.
- Font CSS variables `--font-inter` and `--font-noto-devanagari` wired in `tailwind.config.ts`.

## 4. UI Primitives (`apps/web/src/components/ui/`)
`Button`, `Badge`, `Card` (`CardHeader`, `CardTitle`, `CardDescription`, `CardContent`, `CardFooter`), `Input`, `Select`, `Separator`, `Breadcrumb`, `Pagination`, `Skeleton`, `SectionHeading`.
