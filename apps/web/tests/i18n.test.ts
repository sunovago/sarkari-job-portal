import { describe, expect, it } from "vitest";
import { DEFAULT_LOCALE, SUPPORTED_LOCALES, isSupportedLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";

function collectKeys(obj: Record<string, unknown>, prefix = ""): string[] {
  const keys: string[] = [];
  for (const [k, v] of Object.entries(obj)) {
    const path = prefix ? `${prefix}.${k}` : k;
    if (v && typeof v === "object" && !Array.isArray(v)) {
      keys.push(...collectKeys(v as Record<string, unknown>, path));
    } else {
      keys.push(path);
    }
  }
  return keys.sort();
}

describe("bilingual i18n foundation", () => {
  it("uses Hindi as default locale and supports hi/en", () => {
    expect(DEFAULT_LOCALE).toBe("hi");
    expect(SUPPORTED_LOCALES).toEqual(["hi", "en"]);
    expect(isSupportedLocale("hi")).toBe(true);
    expect(isSupportedLocale("en")).toBe(true);
    expect(isSupportedLocale("fr")).toBe(false);
  });

  it("maintains 100% recursive key parity between Hindi and English dictionaries", async () => {
    const hi = await getDictionary("hi");
    const en = await getDictionary("en");

    const hiKeys = collectKeys(hi as unknown as Record<string, unknown>);
    const enKeys = collectKeys(en as unknown as Record<string, unknown>);

    expect(hiKeys).toEqual(enKeys);
    expect(hiKeys.length).toBeGreaterThan(70);
    expect(hi.common.home).toBe("होम");
    expect(en.common.home).toBe("Home");
  });
});
