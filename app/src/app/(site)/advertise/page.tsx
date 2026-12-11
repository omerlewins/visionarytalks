import type { Metadata } from "next";
import Link from "next/link";
import kit from "@/data/media-kit.json";
import { AdvertiseEnquiry, PrintMediaKit } from "@/components/AdvertiseEnquiry";
import { productionIndexing, publicationURL, socialImage } from "@/lib/seo";
import "@/styles/advertise.css";

const title = "Advertise with Visionary Talks: media kit";
const description =
  "Advertise with Visionary Talks. Media kit, audience, sponsored article, section sponsorship and display formats, and how to send an advertising enquiry.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: publicationURL + "/advertise/" },
  robots: { index: productionIndexing(), follow: productionIndexing() },
  openGraph: {
    title,
    description,
    url: "/advertise/",
    images: [socialImage("/advertise/")],
  },
};

type Stat = { value: string; label: string; note?: string };

const updatedLabel = new Date(kit.updated + "T12:00:00Z").toLocaleDateString(
  "en-US",
  { month: "long", year: "numeric", timeZone: "UTC" },
);

export default function AdvertisePage() {
  const mailto = `mailto:${kit.email}?subject=${encodeURIComponent("Advertising enquiry")}`;
  const stats = kit.audienceStats as Stat[];
  return (
    <article className="vt-advertise">
      <header className="vt-advertise-hero">
        <div>
          <span className="eyebrow">
            ADVERTISE · MEDIA KIT · {updatedLabel.toUpperCase()}
          </span>
          <h1>
            Reach readers who
            <br />
            <em>follow the money.</em>
          </h1>
          <p className="vt-advertise-dek">
            Visionary Talks investigates who owns companies, who runs them, what
            they pay and what they are really worth. Our readers come to us with
            a business question. Put your brand next to the answer.
          </p>
          <div className="vt-advertise-actions">
            <a className="vt-advertise-cta" href={mailto}>
              {kit.email} ↗
            </a>
            <PrintMediaKit />
          </div>
        </div>
        <aside className="vt-advertise-card" aria-label="Media kit summary">
          <span className="eyebrow">AT A GLANCE</span>
          <dl>
            {kit.facts.map(([term, value]) => (
              <div key={term}>
                <dt>{term}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
          <p>
            Advertising enquiries: <a href={mailto}>{kit.email}</a>
          </p>
        </aside>
      </header>

      {stats.length > 0 && (
        <section className="vt-advertise-stats" aria-label="Audience figures">
          {stats.map((s) => (
            <div key={s.label}>
              <strong>{s.value}</strong>
              <span>{s.label}</span>
              {s.note && <small>{s.note}</small>}
            </div>
          ))}
        </section>
      )}

      <section className="vt-advertise-section" aria-labelledby="ad-readers">
        <div className="vt-advertise-section-title">
          <span className="eyebrow">01 / THE AUDIENCE</span>
          <h2 id="ad-readers">
            Curious, practical
            <br />
            and researching.
          </h2>
        </div>
        <div className="vt-advertise-grid three">
          {kit.readers.map((r) => (
            <div key={r.title}>
              <h3>{r.title}</h3>
              <p>{r.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="vt-advertise-section" aria-labelledby="ad-beats">
        <div className="vt-advertise-section-title">
          <span className="eyebrow">02 / WHAT WE COVER</span>
          <h2 id="ad-beats">
            The business.
            <br />
            The people. The money.
          </h2>
        </div>
        <div className="vt-advertise-grid two">
          {kit.beats.map(([name, text, href]) => (
            <Link prefetch={false} key={name} href={href}>
              <h3>
                {name} <span aria-hidden="true">↗</span>
              </h3>
              <p>{text}</p>
            </Link>
          ))}
        </div>
      </section>

      <section className="vt-advertise-section" aria-labelledby="ad-formats">
        <div className="vt-advertise-section-title">
          <span className="eyebrow">03 / WAYS TO WORK WITH US</span>
          <h2 id="ad-formats">
            Formats built
            <br />
            for trust.
          </h2>
          <p className="vt-advertise-note">
            Rates depend on format, placement and timing. Email us and we will
            send the full media kit with audience figures and pricing.
          </p>
        </div>
        <ol className="vt-advertise-formats">
          {kit.formats.map((f, i) => (
            <li key={f.title}>
              <span aria-hidden="true">{String(i + 1).padStart(2, "0")}</span>
              <div>
                <h3>{f.title}</h3>
                <p>{f.text}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section
        className="vt-advertise-section vt-advertise-rules"
        aria-labelledby="ad-rules"
      >
        <div className="vt-advertise-section-title">
          <span className="eyebrow">04 / OUR STANDARDS</span>
          <h2 id="ad-rules">
            Sponsorship never
            <br />
            changes a finding.
          </h2>
        </div>
        <ul>
          {kit.rules.map((rule) => (
            <li key={rule}>{rule}</li>
          ))}
        </ul>
      </section>

      <section className="vt-advertise-section" aria-labelledby="ad-steps">
        <div className="vt-advertise-section-title">
          <span className="eyebrow">05 / HOW IT WORKS</span>
          <h2 id="ad-steps">
            From first email
            <br />
            to live campaign.
          </h2>
        </div>
        <ol className="vt-advertise-steps">
          {kit.steps.map(([step, text], i) => (
            <li key={step}>
              <span aria-hidden="true">{i + 1}</span>
              <h3>{step}</h3>
              <p>{text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section
        id="enquiry"
        className="vt-advertise-enquiry"
        aria-labelledby="ad-enquiry"
      >
        <div>
          <span className="eyebrow">06 / ADVERTISING ENQUIRIES</span>
          <h2 id="ad-enquiry">
            Let’s talk about
            <br />
            <em>your campaign.</em>
          </h2>
          <p>
            Email us directly or use the form. We reply with the full media kit,
            availability and rates.
          </p>
          <a className="vt-advertise-email" href={mailto}>
            {kit.email} ↗
          </a>
          <p className="vt-advertise-note">
            Editorial questions and corrections go to{" "}
            <Link prefetch={false} href="/contact/">
              our contact page
            </Link>
            . Read our{" "}
            <Link prefetch={false} href="/editorial-standards/">
              editorial standards
            </Link>
            .
          </p>
        </div>
        <AdvertiseEnquiry email={kit.email} />
      </section>
    </article>
  );
}
