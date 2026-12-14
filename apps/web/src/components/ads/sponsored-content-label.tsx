export function SponsoredContentLabel({
  labelHi,
  labelEn,
  locale = "hi",
}: {
  labelHi?: string | null;
  labelEn?: string | null;
  locale?: string;
}) {
  const text =
    locale === "hi" ? labelHi || "प्रायोजित" : labelEn || "Sponsored";

  return (
    <span className="inline-flex items-center rounded bg-amber-100 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-amber-900 dark:bg-amber-900/40 dark:text-amber-200">
      {text}
    </span>
  );
}
