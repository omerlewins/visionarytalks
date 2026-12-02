export type AnalyticsChoice = "granted" | "denied" | null;

// Countries where analytics cookies need an opt-in before they are set:
// EU/EEA (GDPR + ePrivacy), the UK and Switzerland. Everywhere else
// (including the US, our main audience) analytics runs by default with an
// easy opt-out.
export const OPT_IN_COUNTRIES = new Set([
  "AT", "BE", "BG", "HR", "CY", "CZ", "DK", "EE", "FI", "FR", "DE", "GR",
  "HU", "IE", "IT", "LV", "LT", "LU", "MT", "NL", "PL", "PT", "RO", "SK",
  "SI", "ES", "SE", "IS", "LI", "NO", "GB", "CH",
]);

// Unknown country (local dev, missing header) is treated as opt-in required.
export function analyticsConsentRequired(country: string | null | undefined) {
  if (!country) return true;
  return OPT_IN_COUNTRIES.has(country.toUpperCase());
}

export function initialAnalyticsChoice(
  saved: string | null,
  privacySignal: boolean,
  consentRequired = true,
): AnalyticsChoice {
  if (privacySignal) return "denied";
  if (saved === "denied" || saved === "granted") return saved;
  // Opt-in regions: no cookie consent is inferred. Null sends only
  // consent-denied cookieless signals. Opt-out regions: measure by default.
  return consentRequired ? null : "granted";
}
