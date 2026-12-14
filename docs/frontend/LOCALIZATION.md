# Localization (Hindi & English)

## Supported Locales
- `hi` (Hindi — Primary / Default)
- `en` (English — Secondary)

## Implementation
- **Routing:** `apps/web/src/middleware.ts` redirects `/` to `/hi` (or `NEXT_LOCALE` cookie / `Accept-Language` preference) and forwards `x-locale` to `apps/web/src/app/layout.tsx` so `<html lang="hi|en">` matches the active route.
- **Dictionaries:** `apps/web/src/i18n/dictionaries/hi.json` and `en.json` loaded via `getDictionary(locale)`.
- **Key Parity:** Verified automatically by `apps/web/tests/i18n.test.ts` using recursive key comparison.
- **IME Safety:** `SearchBar` checks `event.nativeEvent.isComposing` and `keyCode === 229` so Hindi Devanagari IME composition is not interrupted on `Enter`.
