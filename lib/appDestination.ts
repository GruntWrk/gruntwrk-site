import type { Locale } from "./i18n";

export const APP_BASE_URL = "https://app.gruntwrk.com";

export function providerSignupHref() {
  const params = new URLSearchParams({
    intent: "register",
    section: "provider",
    next: "/provider/profile",
  });
  return APP_BASE_URL + "/login?" + params.toString();
}

function supportedCountry(value: string | null | undefined) {
  const normalized = value?.trim().toUpperCase();
  return normalized === "PT" || normalized === "DE" ? normalized : null;
}

/** Language and the customer's explicitly selected service country are independent. */
export function appDestination(href: string, locale: Locale, cookie = "") {
  try {
    const destination = new URL(href);
    if (destination.origin !== APP_BASE_URL) return href;
    destination.searchParams.set("lang", locale);

    // Keep in sync with the app entry points. Other app pages only need the locale.
    const path = destination.pathname.replace(/\/$/, "");
    const countryParam = path === "/jobs/new" ? "countryCode"
      : path === "/directory" || path === "/login" ? "country"
      : null;
    if (!countryParam) return destination.toString();

    const legacyParam = countryParam === "country" ? "countryCode" : "country";
    const savedCountry = cookie.split(";").map(part => part.trim())
      .find(part => part.startsWith("gw_service_country="))?.slice("gw_service_country=".length);
    const country = supportedCountry(destination.searchParams.get(countryParam))
      ?? supportedCountry(destination.searchParams.get(legacyParam))
      ?? supportedCountry(savedCountry);
    destination.searchParams.delete(legacyParam);
    if (country) destination.searchParams.set(countryParam, country);
    else destination.searchParams.delete(countryParam);
    return destination.toString();
  } catch { return href; }
}
