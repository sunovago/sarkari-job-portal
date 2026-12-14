import type { PaginatedResponse } from "@sarkari/shared";

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/**
 * Convert a single snake_case key to camelCase.
 */
export function snakeToCamelKey(key: string): string {
  return key.replace(/_([a-z0-9])/g, (_, char: string) => char.toUpperCase());
}

/**
 * Recursively transform snake_case object keys to camelCase.
 * Leaves arrays, primitives, and nullish values intact.
 */
export function snakeToCamelKeys<T>(value: unknown): T {
  if (Array.isArray(value)) {
    return value.map((item) => snakeToCamelKeys(item)) as T;
  }
  if (!isPlainObject(value)) {
    return value as T;
  }

  const mapped: Record<string, unknown> = {};
  for (const [key, val] of Object.entries(value)) {
    mapped[snakeToCamelKey(key)] = snakeToCamelKeys(val);
  }
  return mapped as T;
}

/**
 * Unwrap FastAPI's `ApiResponse<T>` envelope (`{ success, data, message, meta }`)
 * when present, and normalize keys from snake_case to camelCase.
 */
export function unwrapApiData<T>(raw: unknown): T {
  if (isPlainObject(raw) && "data" in raw && ("success" in raw || "meta" in raw || "message" in raw)) {
    return snakeToCamelKeys<T>(raw.data);
  }
  return snakeToCamelKeys<T>(raw);
}

/**
 * Unwrap FastAPI's paginated `ApiResponse<list[T]>` (`{ data: [...], meta: { page, limit, total, total_pages } }`)
 * or pass through an already-shaped `PaginatedResponse<T>`, normalizing keys to camelCase.
 */
export function unwrapPaginatedResponse<T>(
  raw: unknown,
  fallbackPage = 1,
  fallbackLimit = 12
): PaginatedResponse<T> {
  if (isPlainObject(raw) && "data" in raw && Array.isArray(raw.data)) {
    const items = snakeToCamelKeys<T[]>(raw.data);
    const meta = isPlainObject(raw.meta) ? raw.meta : {};

    const total = typeof meta.total === "number" ? meta.total : items.length;
    const page = typeof meta.page === "number" ? meta.page : fallbackPage;
    const limit =
      typeof meta.limit === "number"
        ? meta.limit
        : typeof meta.page_size === "number"
          ? meta.page_size
          : fallbackLimit;
    const totalPages =
      typeof meta.total_pages === "number"
        ? meta.total_pages
        : typeof meta.totalPages === "number"
          ? meta.totalPages
          : total > 0
            ? Math.ceil(total / Math.max(1, limit))
            : 0;

    return {
      items,
      total,
      page,
      limit,
      totalPages,
    };
  }

  return snakeToCamelKeys<PaginatedResponse<T>>(raw);
}
