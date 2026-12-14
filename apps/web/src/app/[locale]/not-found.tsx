import { NotFoundState } from "@/components/shared/status-state";
import { DEFAULT_LOCALE } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";

export default async function LocaleNotFound() {
  const dict = await getDictionary(DEFAULT_LOCALE);

  return (
    <NotFoundState
      title={dict.common.notFoundTitle}
      description={dict.common.notFoundDescription}
      homeLabel={dict.common.goHome}
      homeHref={`/${DEFAULT_LOCALE}`}
    />
  );
}
