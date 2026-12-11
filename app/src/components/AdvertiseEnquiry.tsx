"use client";

import { useEffect, useRef, useState } from "react";
import { ADVERTISE_FORMATS, enquiryMailto } from "@/lib/advertise";

export function AdvertiseEnquiry({ email }: { email: string }) {
  const [name, setName] = useState("");
  const [visitorEmail, setVisitorEmail] = useState("");
  const [company, setCompany] = useState("");
  const [website, setWebsite] = useState("");
  const [format, setFormat] = useState<string>(ADVERTISE_FORMATS[0]);
  const [timing, setTiming] = useState("");
  const [message, setMessage] = useState("");
  const [fax, setFax] = useState("");
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState("");
  const [sent, setSent] = useState(false);
  const shownAt = useRef(0);
  useEffect(() => {
    shownAt.current = Date.now();
  }, []);

  if (sent)
    return (
      <div className="vt-advertise-form vt-advertise-sent" role="status">
        <strong>Enquiry sent.</strong>
        <p>{status}</p>
      </div>
    );

  const fields = {
    name,
    email: visitorEmail,
    company,
    website,
    format: format as (typeof ADVERTISE_FORMATS)[number],
    timing,
    message,
  };

  return (
    <form
      className="vt-advertise-form"
      action={`mailto:${email}?subject=Advertising%20enquiry`}
      method="post"
      encType="text/plain"
      onSubmit={async (e) => {
        e.preventDefault();
        if (busy) return;
        setBusy(true);
        setStatus("");
        const openEmailApp = () => {
          window.location.href = enquiryMailto(email, fields);
        };
        try {
          const r = await fetch("/api/advertise", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              ...fields,
              website: website.trim(),
              fax,
              elapsedMs: Math.max(0, Date.now() - (shownAt.current || Date.now())),
            }),
          });
          const data = (await r.json().catch(() => ({}))) as {
            message?: string;
            fallback?: string;
          };
          if (r.ok) {
            setStatus(data.message ?? "Thanks. We’ll reply by email.");
            setSent(true);
            return;
          }
          setStatus(data.message ?? "Please check the form and try again.");
          if (data.fallback === "mailto") openEmailApp();
        } catch {
          setStatus(
            "We couldn’t send the form just now, so we’re opening your email app instead.",
          );
          openEmailApp();
        } finally {
          setBusy(false);
        }
      }}
    >
      <div className="vt-advertise-form-row">
        <label>
          Your name
          <input
            name="name"
            required
            maxLength={120}
            autoComplete="name"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </label>
        <label>
          Your email
          <input
            name="email"
            type="email"
            required
            maxLength={254}
            autoComplete="email"
            value={visitorEmail}
            onChange={(e) => setVisitorEmail(e.target.value)}
          />
        </label>
      </div>
      <div className="vt-advertise-form-row">
        <label>
          Company or brand
          <input
            name="company"
            required
            maxLength={120}
            autoComplete="organization"
            value={company}
            onChange={(e) => setCompany(e.target.value)}
          />
        </label>
        <label>
          Website <span>(optional)</span>
          <input
            name="website"
            type="url"
            maxLength={500}
            placeholder="https://"
            value={website}
            onChange={(e) => setWebsite(e.target.value)}
          />
        </label>
      </div>
      <div className="vt-advertise-form-row">
        <label>
          Format
          <select
            name="format"
            value={format}
            onChange={(e) => setFormat(e.target.value)}
          >
            {ADVERTISE_FORMATS.map((f) => (
              <option key={f}>{f}</option>
            ))}
          </select>
        </label>
        <label>
          Timing <span>(optional)</span>
          <input
            name="timing"
            maxLength={120}
            placeholder="For example: a launch in February 2027"
            value={timing}
            onChange={(e) => setTiming(e.target.value)}
          />
        </label>
      </div>
      <label>
        About your campaign <span>(optional)</span>
        <textarea
          name="message"
          rows={4}
          maxLength={3000}
          placeholder="Who you want to reach, your goal and your budget range"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
        />
      </label>
      <div className="vt-advertise-trap" aria-hidden="true">
        <label>
          Leave this empty
          <input
            name="fax"
            tabIndex={-1}
            autoComplete="off"
            value={fax}
            onChange={(e) => setFax(e.target.value)}
          />
        </label>
      </div>
      <button type="submit" disabled={busy}>
        {busy ? "Sending…" : "Send your enquiry ↗"}
      </button>
      {status && (
        <p className="vt-advertise-status" role="alert">
          {status}
        </p>
      )}
      <small>
        Your enquiry goes to our advertising team at {email}. We reply by email.
      </small>
    </form>
  );
}

export function PrintMediaKit() {
  return (
    <button
      type="button"
      className="vt-advertise-print"
      onClick={() => window.print()}
    >
      Save the media kit as PDF ↓
    </button>
  );
}
