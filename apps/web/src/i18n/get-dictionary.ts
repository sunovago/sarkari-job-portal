import type { Locale } from "./config";
import en from "./dictionaries/en.json";
import hi from "./dictionaries/hi.json";

export type Dictionary = typeof en;

const dictionaries: Record<Locale, Dictionary> = {
  hi,
  en,
};

export async function getDictionary(locale: Locale): Promise<Dictionary> {
  return dictionaries[locale] ?? dictionaries.hi;
}
