import { getRequestConfig } from "next-intl/server";

// Sem roteamento por locale: um único idioma fixo por enquanto.
const locale = "pt-BR";

export default getRequestConfig(async () => ({
  locale,
  messages: (await import(`../../messages/${locale}.json`)).default,
}));
