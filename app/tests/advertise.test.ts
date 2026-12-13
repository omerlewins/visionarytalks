import { test } from "node:test";
import assert from "node:assert/strict";
import {
  advertiseInput,
  advertiseMailConfig,
  enquiryMailto,
  resendPayload,
  spamVerdict,
} from "../src/lib/advertise";

const genuine = {
  name: "Dana Reader",
  email: " Dana@Example.COM ",
  company: "Example Co",
  website: "https://example.com",
  format: "Sponsored article",
  timing: "",
  message: "We want to reach founders. See https://example.com/brief",
  fax: "",
  elapsedMs: 42000,
};

test("advertise enquiry accepts a genuine enquiry and normalizes the email", () => {
  const p = advertiseInput.parse(genuine);
  assert.equal(p.email, "dana@example.com");
  assert.equal(spamVerdict(p), "ok");
});

test("advertise enquiry rejects malformed or injected input", () => {
  for (const bad of [
    { ...genuine, email: "not-an-email" },
    { ...genuine, name: "" },
    { ...genuine, company: "Acme\nBcc: victim@example.com" },
    { ...genuine, website: "javascript:alert(1)" },
    { ...genuine, format: "Free backlinks" },
    { ...genuine, elapsedMs: -1 },
    { ...genuine, extra: "field" },
  ])
    assert.equal(advertiseInput.safeParse(bad).success, false);
});

test("advertise spam checks catch the honeypot, instant submits and link stuffing", () => {
  assert.equal(spamVerdict(advertiseInput.parse({ ...genuine, fax: "x" })), "trap");
  assert.equal(spamVerdict(advertiseInput.parse({ ...genuine, elapsedMs: 900 })), "too-fast");
  const links = Array.from({ length: 4 }, (_, i) => `https://spam${i}.example`).join(" ");
  assert.equal(spamVerdict(advertiseInput.parse({ ...genuine, message: links })), "links");
});

test("advertise email is only configured with a Resend key", () => {
  assert.equal(advertiseMailConfig({}, "office@visionarytalks.com"), null);
  const config = advertiseMailConfig(
    { RESEND_API_KEY: "re_test" },
    "office@visionarytalks.com",
  );
  assert.ok(config);
  assert.equal(config.to, "office@visionarytalks.com");
  const payload = resendPayload(config, advertiseInput.parse(genuine));
  assert.deepEqual(payload.to, ["office@visionarytalks.com"]);
  assert.equal(payload.reply_to, "dana@example.com");
  assert.equal(payload.subject, "Advertising enquiry: Example Co");
  assert.match(payload.text, /Format: Sponsored article/);
});

test("advertise fallback opens the visitor's email app with the enquiry", () => {
  const url = enquiryMailto("office@visionarytalks.com", advertiseInput.parse(genuine));
  assert.ok(url.startsWith("mailto:office@visionarytalks.com?subject=Advertising%20enquiry"));
  assert.match(decodeURIComponent(url), /Email: dana@example.com/);
});
