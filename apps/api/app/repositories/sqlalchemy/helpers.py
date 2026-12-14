from typing import Protocol


class HasLanguage(Protocol):
    language: str


def pick_translation[T: HasLanguage](
    translations: list[T],
    preferred_language: str | None = None,
) -> tuple[T | None, str]:
    """Select translation matching preferred_language, falling back to hi -> en -> first."""
    if not translations:
        return None, preferred_language or "hi"

    by_lang = {t.language: t for t in translations}
    for candidate in (preferred_language, "hi", "en"):
        if candidate and candidate in by_lang:
            return by_lang[candidate], candidate

    first = translations[0]
    return first, first.language
