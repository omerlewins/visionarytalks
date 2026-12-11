import { z } from "zod";

export const ADVERTISE_FORMATS = [
  "Sponsored article",
  "Section sponsorship",
  "Display placement",
  "Data or research partnership",
  "Not sure yet",
] as const;

/** A person needs at least this long to fill in the required fields. */
export const ADVERTISE_MIN_FILL_MS = 3000;
/** Links in the campaign description above this count are treated as spam. */
export const ADVERTISE_MAX_LINKS = 3;
/** Enquiries accepted from one network address in a 15-minute window. */
export const ADVERTISE_RATE_LIMIT = 5;

const line = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .refine((v) => !/[\r\n]/.test(v), "Use a single line.");

export const advertiseInput = z
  .object({
    name: line(120).pipe(z.string().min(1)),
    email: z
      .string()
      .trim()
      .max(254)
      .email()
      .transform((v) => v.toLowerCase()),
    company: line(120).pipe(z.string().min(1)),
    website: line(500)
      .default("")
      .refine((v) => v === "" || /^https?:\/\/[^\s]+$/i.test(v), "Use a full web address."),
    format: z.enum(ADVERTISE_FORMATS),
    timing: line(120).default(""),
    message: z.string().trim().max(3000).default(""),
    /** Hidden honeypot field. People never see it; bots fill it in. */
    fax: z.string().max(500).default(""),
    /** Milliseconds between the form appearing and being sent. */
    elapsedMs: z.number().int().nonnegative().max(86_400_000 * 7),
  })
  .strict();

export type AdvertiseEnquiryData = z.infer<typeof advertiseInput>;

export type SpamVerdict = "ok" | "trap" | "too-fast" | "links";

export function spamVerdict(data: AdvertiseEnquiryData): SpamVerdict {
  if (data.fax.trim() !== "") return "trap";
  if (data.elapsedMs < ADVERTISE_MIN_FILL_MS) return "too-fast";
  const links = (data.message.match(/https?:\/\/|www\./gi) ?? []).length;
  if (links > ADVERTISE_MAX_LINKS) return "links";
  return "ok";
}

type EnquiryFields = Pick<
  AdvertiseEnquiryData,
  "name" | "email" | "company" | "website" | "format" | "timing" | "message"
>;

export function enquirySubject(d: Pick<EnquiryFields, "company" | "name">) {
  return `Advertising enquiry: ${d.company.trim() || d.name.trim()}`.replace(
    /[\r\n]+/g,
    " ",
  );
}

export function enquiryBody(d: EnquiryFields) {
  return [
    `Name: ${d.name.trim()}`,
    `Email: ${d.email.trim() || "Not provided"}`,
    `Company or brand: ${d.company.trim()}`,
    `Website: ${d.website.trim() || "Not provided"}`,
    `Format: ${d.format}`,
    `Timing: ${d.timing.trim() || "Flexible"}`,
    "",
    "About the campaign:",
    d.message.trim() || "Please send availability and rates.",
  ].join("\n");
}

export function enquiryMailto(to: string, d: EnquiryFields) {
  return `mailto:${to}?subject=${encodeURIComponent(enquirySubject(d))}&body=${encodeURIComponent(enquiryBody(d))}`;
}

export type AdvertiseMailConfig = {
  apiKey: string;
  from: string;
  to: string;
};

/** Returns null when the site has no email sending configured yet. */
export function advertiseMailConfig(
  env: Record<string, string | undefined>,
  fallbackTo: string,
): AdvertiseMailConfig | null {
  const apiKey = env.RESEND_API_KEY?.trim();
  if (!apiKey) return null;
  return {
    apiKey,
    from:
      env.ADVERTISE_FROM_EMAIL?.trim() ||
      "Visionary Talks <advertise@visionarytalks.com>",
    to: env.ADVERTISE_TO_EMAIL?.trim() || fallbackTo,
  };
}

export function resendPayload(config: AdvertiseMailConfig, d: EnquiryFields) {
  return {
    from: config.from,
    to: config.to
      .split(",")
      .map((v) => v.trim())
      .filter(Boolean),
    reply_to: d.email,
    subject: enquirySubject(d),
    text: enquiryBody(d),
  };
}
