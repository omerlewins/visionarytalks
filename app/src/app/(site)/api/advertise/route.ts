import { createHmac } from "node:crypto";
import { getPayload } from "payload";
import { sql } from "@payloadcms/db-postgres";
import config from "@/payload.config";
import kit from "@/data/media-kit.json";
import {
  ADVERTISE_RATE_LIMIT,
  advertiseInput,
  advertiseMailConfig,
  resendPayload,
  spamVerdict,
} from "@/lib/advertise";
import { allowedNewsletterOrigin } from "@/lib/newsletter";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const response = (
  status: number,
  message: string,
  extra: Record<string, unknown> = {},
) =>
  Response.json(
    { message, ...extra },
    { status, headers: { "Cache-Control": "no-store" } },
  );

const SENT = "Thanks. Your enquiry is with our team, and we’ll reply by email.";
const FALLBACK =
  "We couldn’t send the form just now, so we’re opening your email app with your enquiry instead.";

/** Returns false when this address has used up its attempts. Fails open. */
async function withinRateLimit(request: Request) {
  try {
    const payload = await getPayload({ config });
    const address =
      request.headers.get("x-real-ip") ??
      request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
      "unknown";
    const window = Math.floor(Date.now() / 900000);
    const bucket = createHmac("sha256", payload.secret)
      .update("advertise:" + address + ":" + window)
      .digest("hex");
    const expires = new Date((window + 1) * 900000).toISOString();
    const limit = await payload.db.drizzle.execute(
      sql`INSERT INTO newsletter_rate_limits (bucket, attempts, expires_at) VALUES (${bucket},1,${expires}) ON CONFLICT (bucket) DO UPDATE SET attempts=newsletter_rate_limits.attempts+1 WHERE newsletter_rate_limits.attempts<${ADVERTISE_RATE_LIMIT} RETURNING bucket`,
    );
    return limit.rows.length > 0;
  } catch {
    // A database problem must not cost a genuine lead.
    return true;
  }
}

export async function POST(request: Request) {
  if (
    !allowedNewsletterOrigin(
      request.headers.get("origin"),
      request.url,
      request.headers.get("host"),
      request.headers.get("x-forwarded-proto"),
    )
  )
    return response(403, "Please use the enquiry form on this website.");
  if (!request.headers.get("content-type")?.startsWith("application/json"))
    return response(415, "Please use the enquiry form.");
  if (Number(request.headers.get("content-length")) > 8192)
    return response(413, "Your enquiry is too long.");
  const raw = await request.text();
  if (raw.length > 8192) return response(413, "Your enquiry is too long.");

  let parsed: ReturnType<typeof advertiseInput.safeParse>;
  try {
    parsed = advertiseInput.safeParse(JSON.parse(raw));
  } catch {
    return response(400, "Please check the form and try again.");
  }
  if (!parsed.success)
    return response(
      400,
      "Please add your name, company and a valid email address.",
    );

  const verdict = spamVerdict(parsed.data);
  // Bots that fill the hidden field get a normal-looking answer and nothing is sent.
  if (verdict === "trap") return response(202, SENT);
  if (verdict === "too-fast")
    return response(
      400,
      "That was quicker than we expected. Please check your details and send again.",
    );
  if (verdict === "links")
    return response(
      400,
      "Please include no more than three links in your message.",
    );

  if (!(await withinRateLimit(request)))
    return response(429, "Too many attempts. Please try again in 15 minutes.");

  const mail = advertiseMailConfig(process.env, kit.email);
  if (!mail) return response(503, FALLBACK, { fallback: "mailto" });

  try {
    const sent = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${mail.apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(resendPayload(mail, parsed.data)),
      signal: AbortSignal.timeout(10000),
    });
    if (!sent.ok) {
      console.error("advertise enquiry: email provider returned", sent.status);
      return response(502, FALLBACK, { fallback: "mailto" });
    }
    return response(202, SENT);
  } catch {
    console.error("advertise enquiry: email provider unreachable");
    return response(502, FALLBACK, { fallback: "mailto" });
  }
}
