"use client";

import { useState } from "react";

const formats = [
  "Sponsored article",
  "Section sponsorship",
  "Display placement",
  "Data or research partnership",
  "Not sure yet",
];

export function AdvertiseEnquiry({ email }: { email: string }) {
  const [name, setName] = useState("");
  const [company, setCompany] = useState("");
  const [website, setWebsite] = useState("");
  const [format, setFormat] = useState(formats[0]);
  const [timing, setTiming] = useState("");
  const [message, setMessage] = useState("");
  return (
    <form
      className="vt-advertise-form"
      action={`mailto:${email}?subject=Advertising%20enquiry`}
      method="post"
      encType="text/plain"
      onSubmit={(e) => {
        e.preventDefault();
        const subject = `Advertising enquiry: ${company.trim() || name.trim()}`;
        const body = [
          `Name: ${name.trim()}`,
          `Company or brand: ${company.trim()}`,
          `Website: ${website.trim() || "Not provided"}`,
          `Format: ${format}`,
          `Timing: ${timing.trim() || "Flexible"}`,
          "",
          "About the campaign:",
          message.trim() || "Please send availability and rates.",
        ].join("\n");
        window.location.href = `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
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
      </div>
      <div className="vt-advertise-form-row">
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
        <label>
          Format
          <select
            name="format"
            value={format}
            onChange={(e) => setFormat(e.target.value)}
          >
            {formats.map((f) => (
              <option key={f}>{f}</option>
            ))}
          </select>
        </label>
      </div>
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
      <button type="submit">Send your enquiry by email ↗</button>
      <small>
        Opens your email app with your enquiry addressed to {email}. Send it
        there to complete the request.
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
