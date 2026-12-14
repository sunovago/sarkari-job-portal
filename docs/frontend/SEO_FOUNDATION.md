# SEO Foundation (Phase 2)

## Implemented Metadata (`apps/web/src/app/[locale]/page.tsx` & `layout.tsx`)
- `metadataBase` configured from `NEXT_PUBLIC_APP_URL`.
- Dynamic localized `title` and `description` via `generateMetadata()`.
- `alternates.canonical` (`/${locale}`) and `alternates.languages` (`hi: "/hi"`, `en: "/en"`).
- `openGraph` (`title`, `description`, `url`, `siteName`, `locale`, `type: "website"`) and `twitter` summary card metadata.
- `WebSite` + `Organization` JSON-LD structured data declaring the portal's independent private identity.
- **Phase Boundary:** `JobPosting` schema is intentionally omitted in P2 until real recruitment publishing is implemented in P3/P4.
