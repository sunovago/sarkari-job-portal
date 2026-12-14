const SAFE_SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

/**
 * Validate external URLs to allow only safe HTTP/HTTPS schemes.
 * Returns normalized URL string or null if invalid/unsafe.
 */
export function sanitizeExternalUrl(rawUrl: string | null | undefined): string | null {
  if (!rawUrl) {
    return null;
  }
  const trimmed = rawUrl.trim();
  if (!trimmed) {
    return null;
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
      return null;
    }
    return parsed.toString();
  } catch {
    return null;
  }
}

/**
 * Validate route slug parameters against safe lowercase kebab-case pattern.
 */
export function isValidSlug(slug: string | null | undefined): boolean {
  if (!slug || slug.length > 160) {
    return false;
  }
  return SAFE_SLUG_RE.test(slug);
}

/**
 * Validate job slug route parameters against safe lowercase kebab-case pattern.
 */
export function isValidJobSlug(slug: string | null | undefined): boolean {
  return isValidSlug(slug);
}

export const SAFE_EXTERNAL_LINK_PROPS = {
  target: "_blank",
  rel: "noopener noreferrer nofollow",
} as const;
