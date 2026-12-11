"use client";

import { useMemo, useState } from "react";
import "@/styles/report-graphics.css";

// Interactive graphics for the December 2026 creators-owners batch. Every
// figure is sourced in growth/articles/2026-12-creators-owners/*.md:
// TikTok stakes from Shou Chew's Dec 18, 2025 memo (CNBC) and TikTok's
// investor list; Spirit holders from SEC Schedule 13G/13D filings, asset
// sales from court-approved sales (Skift, Aerospace Global News, Simple
// Flying), financials from Spirit's annual reports via Wikipedia; creator
// net worth from Celebrity Net Worth (Aug 31, 2026 YouTuber list; GigWise's
// Nov 30, 2026 compilation for streamers) and earnings from Forbes Top
// Creators 2026.

const money = (m: number) =>
  m >= 1000
    ? `$${(m / 1000).toFixed(m % 1000 === 0 ? 0 : m >= 10000 ? 0 : 1)}B`
    : `$${m % 1 === 0 ? m : m.toFixed(1)}M`;

function Frame({
  eyebrow,
  title,
  lede,
  source,
  children,
  tone = "light",
}: {
  eyebrow: string;
  title: string;
  lede?: string;
  source: string;
  children: React.ReactNode;
  tone?: "light" | "dark";
}) {
  return (
    <figure className={`rg rg-${tone}`}>
      <header className="rg-head">
        <span className="rg-eyebrow">{eyebrow}</span>
        <p className="rg-title">{title}</p>
        {lede ? <p className="rg-lede">{lede}</p> : null}
      </header>
      {children}
      <figcaption className="rg-source">{source}</figcaption>
    </figure>
  );
}

/* ---------------- TikTok ---------------- */

const tiktokStakes = [
  {
    id: "oracle",
    name: "Oracle",
    pct: 15,
    color: "#c74634",
    group: "Managing investor",
    detail:
      "Larry Ellison's cloud company. Also the trusted security partner: US user data sits in Oracle's US data centers. Oracle's 10-Q calls the joint venture an equity-method investee with a 15% interest.",
  },
  {
    id: "silverlake",
    name: "Silver Lake",
    pct: 15,
    color: "#3d6fb6",
    group: "Managing investor",
    detail:
      "Private equity firm. Co-CEO Egon Durban sits on the seven-member board.",
  },
  {
    id: "mgx",
    name: "MGX",
    pct: 15,
    color: "#2f9a7a",
    group: "Managing investor",
    detail:
      "Abu Dhabi state-backed AI investment fund. Chief strategy officer David Scott sits on the board.",
  },
  {
    id: "new",
    name: "New investors",
    pct: 5,
    color: "#8a6cc2",
    group: "Other investors",
    detail:
      "Dell Family Office, Vastmere (Susquehanna), Alpha Wave, Revolution, Merritt Way (Dragoneer), Via Nova (General Atlantic), Virgo LI (Yuri and Julia Milner) and NJJ Capital (Xavier Niel). Individual stakes are not public.",
  },
  {
    id: "affiliates",
    name: "ByteDance investors' affiliates",
    pct: 30.1,
    color: "#d9a441",
    group: "Existing ByteDance investors",
    detail:
      "Vehicles linked to ByteDance's outside shareholders, described in the memo as holding just over 30%. Figure here is 100% minus the other stakes.",
  },
  {
    id: "bytedance",
    name: "ByteDance",
    pct: 19.9,
    color: "#1c1c1c",
    group: "Chinese parent",
    detail:
      "TikTok's parent keeps 19.9%, just under the 20% ceiling in the 2024 divestiture law. It still owns the algorithm and runs US ads and TikTok Shop.",
  },
];

function TikTokStack() {
  const [active, setActive] = useState("bytedance");
  const current = tiktokStakes.find((s) => s.id === active)!;
  return (
    <Frame
      eyebrow="OWNERSHIP · TIKTOK USDS JOINT VENTURE LLC"
      title="Who owns TikTok in the US"
      lede="Tap a slice. Stakes since the joint venture was established on January 22, 2026."
      source="Source: Shou Chew memo, Dec 18, 2025 (CNBC); TikTok investor list; Oracle 10-Q, Aug 31, 2026. The 30.1% is the remainder after the other published stakes."
    >
      <div className="rg-stack" role="group" aria-label="TikTok US ownership stakes">
        {tiktokStakes.map((s) => (
          <button
            key={s.id}
            type="button"
            className={`rg-stack-seg${s.id === active ? " is-active" : ""}`}
            style={{ flexGrow: s.pct, background: s.color }}
            onClick={() => setActive(s.id)}
            onMouseEnter={() => setActive(s.id)}
            aria-pressed={s.id === active}
            aria-label={`${s.name}: ${s.pct}%`}
          >
            <span>{s.pct}%</span>
          </button>
        ))}
      </div>
      <div className="rg-brace">
        <span style={{ flexGrow: 80.1 }}>US-led and allied investors · 80.1%</span>
        <span style={{ flexGrow: 19.9 }}>ByteDance · 19.9%</span>
      </div>
      <div className="rg-detail">
        <span className="rg-swatch" style={{ background: current.color }} />
        <div>
          <p className="rg-detail-name">
            {current.name} <strong>{current.pct}%</strong>
            <em>{current.group}</em>
          </p>
          <p>{current.detail}</p>
        </div>
      </div>
      <ul className="rg-legend">
        {tiktokStakes.map((s) => (
          <li key={s.id}>
            <button type="button" onClick={() => setActive(s.id)}>
              <span className="rg-swatch" style={{ background: s.color }} />
              {s.name} · {s.pct}%
            </button>
          </li>
        ))}
      </ul>
    </Frame>
  );
}

function TikTokSplit() {
  const jv = [
    "US user data, stored in Oracle's US cloud",
    "Content moderation and trust and safety",
    "Security of the recommendation algorithm",
    "Retraining the algorithm on US data",
    "Software assurance and audits",
  ];
  const bd = [
    "The algorithm's code and intellectual property",
    "TikTok Shop (e-commerce) in the US",
    "US advertising sales and marketing",
    "Making the app work with TikTok worldwide",
  ];
  return (
    <Frame
      eyebrow="TWO TIKTOKS"
      title="Who runs what in the US"
      lede="The deal split TikTok's American business between two owners."
      source="Source: Shou Chew memo to staff, Dec 18, 2025, as reported by CNBC."
    >
      <div className="rg-split">
        <div className="rg-split-col rg-split-jv">
          <p className="rg-split-head">TikTok USDS Joint Venture</p>
          <p className="rg-split-sub">US-led consortium · ByteDance 19.9%</p>
          <ul>
            {jv.map((x) => (
              <li key={x}>{x}</li>
            ))}
          </ul>
        </div>
        <div className="rg-split-mid" aria-hidden="true">
          <span>algorithm licensed</span>
          <b>⟵</b>
        </div>
        <div className="rg-split-col rg-split-bd">
          <p className="rg-split-head">TikTok&apos;s global US entities</p>
          <p className="rg-split-sub">Controlled by ByteDance</p>
          <ul>
            {bd.map((x) => (
              <li key={x}>{x}</li>
            ))}
          </ul>
        </div>
      </div>
    </Frame>
  );
}

/* ---------------- Spirit ---------------- */

type Sale = {
  asset: string;
  buyer: string;
  m: number;
  kind: "creditor" | "aviation" | "investor" | "tech";
  note: string;
  pending?: boolean;
};
const spiritSales: Sale[] = [
  { asset: "23 Airbus jets", buyer: "Save 2026-B (Spirit's noteholders)", m: 567.4, kind: "creditor", note: "Approved Sept 23, 2026; partly a credit bid" },
  { asset: "20 Airbus jets", buyer: "CSDS Asset Management", m: 533.5, kind: "investor", note: "Stalking-horse bid became the winning bid" },
  { asset: "4 Airbus A321s", buyer: "FTAI Aviation", m: 100.7, kind: "aviation", note: "Approved Sept 23, 2026" },
  { asset: "Headquarters campus", buyer: "Hill City Capital affiliate (Atlas Air owner)", m: 93.25, kind: "investor", note: "August 2026; Atlas Air moving in" },
  { asset: "22 LaGuardia slots", buyer: "JetBlue", m: 58.5, kind: "aviation", note: "July 20, 2026; Frontier bid $57.5M" },
  { asset: "Customer data archive", buyer: "Google", m: 10, kind: "tech", note: "Won Aug 2026 auction; not approved as of Nov 2026", pending: true },
];
const saleColors = {
  creditor: "#e8b923",
  aviation: "#4f8fd6",
  investor: "#9a7bd1",
  tech: "#4fb39a",
};
const saleLabels = {
  creditor: "Spirit's own creditors",
  aviation: "Airlines and lessors",
  investor: "Investment firms",
  tech: "Tech company",
};

function SpiritBreakup() {
  const [hover, setHover] = useState<number | null>(null);
  const max = Math.max(...spiritSales.map((s) => s.m));
  const total = spiritSales.filter((s) => !s.pending).reduce((a, s) => a + s.m, 0);
  return (
    <Frame
      tone="dark"
      eyebrow="SPIRIT AIRLINES · 2026 BANKRUPTCY SALES"
      title="Where the pieces of Spirit went"
      lede={`More than ${money(Math.floor(total / 100) * 100)} raised from the approved sales below since the May 2 shutdown. Leased jets went back to their owners.`}
      source="Source: court-approved sales reported by Aerospace Global News (Sept 25, 2026), Skift (July 20, 2026), Simple Flying (Dec 6, 2026); Google sale per Wikipedia."
    >
      <ul className="rg-legend rg-legend-inline">
        {(Object.keys(saleLabels) as (keyof typeof saleLabels)[]).map((k) => (
          <li key={k}>
            <span className="rg-swatch" style={{ background: saleColors[k] }} />
            {saleLabels[k]}
          </li>
        ))}
      </ul>
      <ol className="rg-bars">
        {spiritSales.map((s, i) => (
          <li
            key={s.asset}
            className={hover === i ? "is-active" : undefined}
            onMouseEnter={() => setHover(i)}
            onMouseLeave={() => setHover(null)}
            onClick={() => setHover(hover === i ? null : i)}
          >
            <div className="rg-bar-label">
              <strong>{s.asset}</strong>
              <span>{s.buyer}</span>
            </div>
            <div className="rg-bar-track">
              <span
                className={`rg-bar-fill${s.pending ? " is-pending" : ""}`}
                style={{
                  width: `${Math.max((s.m / max) * 100, 1.5)}%`,
                  background: saleColors[s.kind],
                }}
              />
              <span className="rg-bar-value">{money(s.m)}</span>
            </div>
            {hover === i ? <p className="rg-bar-note">{s.note}</p> : null}
          </li>
        ))}
      </ol>
    </Frame>
  );
}

// Schedule 13G/13D filings on Spirit Aviation Holdings (CIK 1498710).
const holderFilings: { holder: string; points: [string, number][] }[] = [
  { holder: "Citadel Advisors", points: [["2025-04-29", 9.9]] },
  { holder: "PIMCO", points: [["2025-06-30", 9.9]] },
  { holder: "Arena Capital", points: [["2025-06-30", 9.9]] },
  { holder: "Cyrus Capital", points: [["2025-06-30", 8.6]] },
  { holder: "Ares Management", points: [["2025-06-30", 7.5]] },
  { holder: "M&G", points: [["2025-06-30", 7.09], ["2026-03-31", 5.8], ["2026-04-23", 0]] },
  { holder: "Rokos Capital", points: [["2025-06-30", 5.1], ["2025-09-30", 1.0]] },
  { holder: "AllianceBernstein", points: [["2025-09-30", 9.0]] },
  { holder: "Esopus Creek", points: [["2025-09-10", 5]] },
  { holder: "Vladimir & Angelica Galkin", points: [["2026-04-23", 5]] },
];
const holderEvents: [string, string][] = [
  ["2025-03-12", "Emerges from first bankruptcy"],
  ["2025-08-29", "Second Chapter 11"],
  ["2026-05-02", "Stops flying"],
];

function SpiritHolders() {
  const start = Date.parse("2025-03-01");
  const end = Date.parse("2026-05-31");
  const x = (d: string) => ((Date.parse(d) - start) / (end - start)) * 100;
  const ticks = ["2025-04-01", "2025-07-01", "2025-10-01", "2026-01-01", "2026-04-01"];
  const tickLabel = (d: string) =>
    new Date(d + "T00:00:00Z").toLocaleDateString("en-US", {
      month: "short",
      year: "numeric",
      timeZone: "UTC",
    });
  return (
    <Frame
      eyebrow="PRIMARY RECORD · SEC SCHEDULE 13G AND 13D"
      title="Who reported owning 5% or more of Spirit"
      lede="Each dot is a filing. Bigger dots are bigger stakes; a hollow dot means the holder reported falling below 5%."
      source="Source: Schedule 13G and 13D filings on Spirit Aviation Holdings, SEC EDGAR, read Dec 11, 2026. 9.9% is often a contractual ownership cap."
    >
      <div className="rg-dots">
        <div className="rg-dots-axis" aria-hidden="true">
          {ticks.map((t, i) => (
            <span key={t} className={i % 2 ? "rg-tick-minor" : undefined} style={{ left: `${x(t)}%` }}>
              {tickLabel(t)}
            </span>
          ))}
        </div>
        {holderEvents.map(([d, label], i) => (
          <div key={d} className={`rg-dots-event${i === holderEvents.length - 1 ? " is-last" : ""}`} style={{ left: `calc(var(--rg-dots-label) + (100% - var(--rg-dots-label)) * ${x(d) / 100})` }}>
            <span>{label}</span>
          </div>
        ))}
        {holderFilings.map((h) => (
          <div className="rg-dots-row" key={h.holder}>
            <span className="rg-dots-name">{h.holder}</span>
            <div className="rg-dots-lane">
              {h.points.map(([d, pct], i) => (
                <span
                  key={d}
                  className={`rg-dot${pct < 5 ? " is-out" : ""}${
                    h.points[i + 1] && Date.parse(h.points[i + 1][0]) - Date.parse(d) < 90 * 864e5
                      ? " label-left"
                      : ""
                  }`}
                  style={{
                    left: `${x(d)}%`,
                    width: `${10 + Math.max(pct, 2) * 2.2}px`,
                    height: `${10 + Math.max(pct, 2) * 2.2}px`,
                  }}
                  title={`${h.holder}: ${pct}% as of ${d}`}
                >
                  <em>{pct}%</em>
                </span>
              ))}
            </div>
          </div>
        ))}
      </div>
      <p className="rg-dots-key">
        Dashed lines: emerged from first bankruptcy (Mar 12, 2025) · second Chapter 11 (Aug 29, 2025) · stopped flying (May 2, 2026)
      </p>
    </Frame>
  );
}

const spiritYears: [number, number, number][] = [
  [2010, 781, 73],
  [2011, 1071, 77],
  [2012, 1318, 109],
  [2013, 1654, 177],
  [2014, 1932, 225],
  [2015, 2141, 317],
  [2016, 2320, 263],
  [2017, 2644, 416],
  [2018, 3323, 156],
  [2019, 3831, 335],
  [2020, 1810, -429],
  [2021, 3230, -473],
  [2022, 5068, -554],
  [2023, 5362, -447],
  [2024, 4812, -1230],
  [2025, 3720, -2833],
];

function SpiritFinancials() {
  const [mode, setMode] = useState<"profit" | "revenue">("profit");
  const [hover, setHover] = useState<number | null>(null);
  const values = spiritYears.map((y) => (mode === "profit" ? y[2] : y[1]));
  const max = Math.max(...values, 0);
  const min = Math.min(...values, 0);
  const span = max - min;
  const zero = (max / span) * 100;
  const shown = hover ?? spiritYears.length - 1;
  return (
    <Frame
      eyebrow="SPIRIT AIRLINES · 2010–2025"
      title={mode === "profit" ? "A decade of profit, then six years of losses" : "Revenue kept growing until the end"}
      lede="Switch between net profit and revenue. Tap a year for the figure."
      source="Source: Spirit Airlines annual reports, as compiled on Wikipedia; Spirit Aviation Holdings 2025 10-K."
    >
      <div className="rg-toggle" role="group" aria-label="Measure">
        <button type="button" aria-pressed={mode === "profit"} onClick={() => setMode("profit")}>
          Net profit or loss
        </button>
        <button type="button" aria-pressed={mode === "revenue"} onClick={() => setMode("revenue")}>
          Revenue
        </button>
      </div>
      <p className="rg-readout">
        <strong>{spiritYears[shown][0]}</strong>{" "}
        {mode === "profit"
          ? `${values[shown] < 0 ? "loss of " : "profit of "}${money(Math.abs(values[shown]))}`
          : `revenue of ${money(values[shown])}`}
      </p>
      <div className="rg-cols" style={{ ["--rg-zero" as string]: zero } as React.CSSProperties}>
        {spiritYears.map((y, i) => {
          const v = values[i];
          const h = (Math.abs(v) / span) * 100;
          return (
            <button
              type="button"
              key={y[0]}
              className={`rg-col${i === shown ? " is-active" : ""}`}
              onMouseEnter={() => setHover(i)}
              onFocus={() => setHover(i)}
              onClick={() => setHover(i)}
              aria-label={`${y[0]}: ${money(v)}`}
            >
              <span
                className={`rg-col-bar${v < 0 ? " is-neg" : ""}${mode === "revenue" ? " is-rev" : ""}`}
                style={
                  v < 0
                    ? { top: `${zero}%`, height: `${h}%` }
                    : { bottom: `${100 - zero}%`, height: `${h}%` }
                }
              />
              <span className="rg-col-year">{String(y[0]).slice(2)}</span>
            </button>
          );
        })}
      </div>
    </Frame>
  );
}

/* ---------------- Creators ---------------- */

type Creator = {
  name: string;
  nw: number; // net worth estimate, $M
  nwLow?: number;
  earn?: number; // Forbes 2026 earnings, $M
  cat: string;
  note: string;
};

const youtubers: Creator[] = [
  { name: "MrBeast", nw: 2600, earn: 300, cat: "Products & companies", note: "Majority of Beast Industries (Feastables, Lunchly, Beast Games)" },
  { name: "Jake Paul", nw: 200, cat: "Boxing", note: "Fight purses, Most Valuable Promotions, Anti Fund" },
  { name: "Jeffree Star", nw: 160, cat: "Products & companies", note: "Jeffree Star Cosmetics" },
  { name: "Logan Paul", nw: 150, cat: "Products & companies", note: "Prime stake, WWE, podcast" },
  { name: "KSI", nw: 150, cat: "Products & companies", note: "Prime co-founder, Sidemen, music" },
  { name: "Ryan Kaji", nw: 100, cat: "Kids' licensing", note: "Ryan's World toys, clothing, TV" },
  { name: "Markiplier", nw: 95, earn: 38, cat: "Media & film", note: "Iron Lung film, Cloak, GoPro stake" },
  { name: "Linus Sebastian", nw: 60, cat: "Media & film", note: "Linus Media Group" },
  { name: "Dhar Mann", nw: 50, earn: 65, cat: "Media & film", note: "Dhar Mann Studios" },
  { name: "Mark Rober", nw: 50, earn: 30, cat: "Products & companies", note: "CrunchLabs build boxes" },
  { name: "Michelle Phan", nw: 50, cat: "Products & companies", note: "Ipsy stake" },
  { name: "Ms. Rachel", nw: 50, earn: 26, cat: "Kids' licensing", note: "Toys, music, licensing" },
  { name: "PewDiePie", nw: 45, cat: "Ads & sponsorships", note: "Ads, sponsorships, merchandise" },
  { name: "Blippi", nw: 40, cat: "Kids' licensing", note: "Toys, books, live shows" },
  { name: "Jacksepticeye", nw: 40, cat: "Ads & sponsorships", note: "Sponsorships, Cloak, coffee brand" },
  { name: "Preston", nw: 40, cat: "Ads & sponsorships", note: "Channel network, merchandise" },
  { name: "Unspeakable", nw: 40, cat: "Ads & sponsorships", note: "Video catalog sold to Spotter" },
  { name: "Like Nastya", nw: 35, cat: "Kids' licensing", note: "Licensing, catalog deal" },
  { name: "DanTDM", nw: 35, cat: "Ads & sponsorships", note: "Minecraft channel, books" },
  { name: "IShowSpeed", nw: 35, earn: 30, cat: "Ads & sponsorships", note: "Livestreams, sponsorships, music" },
  { name: "Link Neal", nw: 35, earn: 37, cat: "Media & film", note: "Mythical Entertainment (Forbes figure is the duo's)" },
  { name: "Rhett McLaughlin", nw: 35, earn: 37, cat: "Media & film", note: "Mythical Entertainment (Forbes figure is the duo's)" },
];

const streamers: Creator[] = [
  { name: "Adin Ross", nw: 60, nwLow: 24, cat: "Kick", note: "Kick contract; other estimates $24M–$40M" },
  { name: "xQc", nw: 50, cat: "Kick", note: "2023 Kick deal: $70M guaranteed, up to $100M" },
  { name: "Ninja", nw: 50, cat: "Twitch", note: "2019 Mixer exclusive, about $30M" },
  { name: "Kai Cenat", nw: 45, cat: "Twitch", note: "Dec 2026 Amazon deal worth up to $125M (not yet in estimate)" },
  { name: "Shroud", nw: 50, nwLow: 40, cat: "Twitch", note: "Estimates $40M–$50M; 2019 Mixer deal" },
  { name: "IShowSpeed", nw: 35, earn: 30, cat: "YouTube", note: "Forbes 2026 earnings $30M" },
  { name: "Amouranth", nw: 35, cat: "Twitch", note: "Non-exclusive Kick deal, 2023" },
  { name: "Ibai", nw: 14, cat: "Twitch", note: "KOI esports, Kings League" },
  { name: "Summit1g", nw: 12, cat: "Twitch", note: "Long-term Twitch contract" },
  { name: "Nickmercs", nw: 12, cat: "Kick", note: "2023 Kick deal, about $10M" },
  { name: "AuronPlay", nw: 10, cat: "Twitch", note: "Books, stage shows" },
  { name: "TheGrefg", nw: 9.8, cat: "Twitch", note: "Most common public estimate" },
  { name: "Tfue", nw: 9, cat: "Twitch", note: "Sponsorships" },
  { name: "Sodapoppin", nw: 8, cat: "Twitch", note: "OTK co-founder; common estimate" },
  { name: "TimTheTatman", nw: 8, cat: "Twitch", note: "YouTube exclusive 2021–2024" },
  { name: "Rubius", nw: 7, cat: "Twitch", note: "TV work, brand deals" },
  { name: "Pokimane", nw: 6, cat: "Twitch", note: "Myna Snacks co-founder" },
];

const catColors: Record<string, string> = {
  "Products & companies": "#e0533d",
  Boxing: "#2c2c2c",
  "Kids' licensing": "#f2a93b",
  "Media & film": "#3f7fc9",
  "Ads & sponsorships": "#46a88a",
  Twitch: "#8b5cf6",
  Kick: "#3fbf3f",
  YouTube: "#e5302a",
};

function CreatorRanking({ kind }: { kind: "youtubers" | "streamers" }) {
  const data = kind === "youtubers" ? youtubers : streamers;
  const [metric, setMetric] = useState<"nw" | "earn">("nw");
  const [hideTop, setHideTop] = useState(false);
  const [cat, setCat] = useState<string>("All");
  const [open, setOpen] = useState<string | null>(null);
  const cats = useMemo(() => ["All", ...new Set(data.map((d) => d.cat))], [data]);
  const rows = data
    .filter((d) => cat === "All" || d.cat === cat)
    .filter((d) => !(hideTop && kind === "youtubers" && d.name === "MrBeast"))
    .filter((d) => metric === "nw" || d.earn != null)
    // Net worth keeps the article's published rank order (ranges sit where
    // the article ranks them); earnings sort by value.
    .sort((a, b) => (metric === "nw" ? 0 : (b.earn ?? 0) - (a.earn ?? 0)));
  const val = (d: Creator) => (metric === "nw" ? d.nw : (d.earn ?? 0));
  const max = Math.max(...rows.map(val), 1);
  return (
    <Frame
      eyebrow={kind === "youtubers" ? "RICHEST YOUTUBERS · 2026" : "RICHEST STREAMERS · 2026"}
      title={
        metric === "earn"
          ? "Forbes 2026 earnings, for creators Forbes published"
          : kind === "youtubers"
            ? "MrBeast is worth more than the next 21 combined"
            : "The richest live streamers, by estimated net worth"
      }
      lede="Filter by type, or tap a name for where the money comes from."
      source={
        kind === "youtubers"
          ? "Source: net worth, Celebrity Net Worth (Aug 31, 2026); earnings, Forbes Top Creators 2026 (June 23, 2026). Estimates, not audited figures."
          : "Source: Celebrity Net Worth estimates as compiled by GigWise (Nov 30, 2026); IShowSpeed from Celebrity Net Worth (Aug 2026); earnings from Forbes 2026. Pale bar ends show a range."
      }
    >
      <div className="rg-controls">
        {kind === "youtubers" ? (
          <div className="rg-toggle" role="group" aria-label="Measure">
            <button type="button" aria-pressed={metric === "nw"} onClick={() => setMetric("nw")}>
              Net worth
            </button>
            <button type="button" aria-pressed={metric === "earn"} onClick={() => setMetric("earn")}>
              Forbes earnings
            </button>
          </div>
        ) : null}
        {kind === "youtubers" ? (
          <label className="rg-check">
            <input type="checkbox" checked={hideTop} onChange={(e) => setHideTop(e.target.checked)} />
            Hide MrBeast to see the rest
          </label>
        ) : null}
        <div className="rg-chips" role="group" aria-label="Filter">
          {cats.map((c) => (
            <button
              key={c}
              type="button"
              aria-pressed={cat === c}
              onClick={() => setCat(c)}
              style={c !== "All" ? ({ ["--chip" as string]: catColors[c] } as React.CSSProperties) : undefined}
            >
              {c}
            </button>
          ))}
        </div>
      </div>
      {rows.length === 0 ? (
        <p className="rg-empty">No creator in this group has a published Forbes 2026 figure.</p>
      ) : (
        <ol className="rg-rank">
          {rows.map((d, i) => (
            <li key={d.name} className={open === d.name ? "is-open" : undefined}>
              <button type="button" onClick={() => setOpen(open === d.name ? null : d.name)} aria-expanded={open === d.name}>
                <span className="rg-rank-n">{i + 1}</span>
                <span className="rg-rank-name">{d.name}</span>
                <span className="rg-rank-track">
                  {metric === "nw" && d.nwLow != null ? (
                    <span className="rg-rank-range" style={{ width: `${(d.nw / max) * 100}%`, background: catColors[d.cat] }} />
                  ) : null}
                  <span
                    className="rg-rank-fill"
                    style={{
                      width: `${Math.max(((metric === "nw" && d.nwLow != null ? d.nwLow : val(d)) / max) * 100, 0.8)}%`,
                      background: catColors[d.cat],
                    }}
                  />
                </span>
                <span className="rg-rank-val">
                  {metric === "nw" && d.nwLow != null ? `${money(d.nwLow)}–${money(d.nw)}` : money(val(d))}
                </span>
              </button>
              {open === d.name ? (
                <p className="rg-rank-note">
                  <span className="rg-swatch" style={{ background: catColors[d.cat] }} /> {d.cat} · {d.note}
                  {metric === "nw" && d.earn != null ? ` · Forbes 2026 earnings ${money(d.earn)}` : ""}
                </p>
              ) : null}
            </li>
          ))}
        </ol>
      )}
    </Frame>
  );
}

function YouTubeSources() {
  const [withTop, setWithTop] = useState(false);
  const groups = useMemo(() => {
    const m = new Map<string, { total: number; names: string[] }>();
    for (const y of youtubers) {
      if (!withTop && y.name === "MrBeast") continue;
      const g = m.get(y.cat) ?? { total: 0, names: [] };
      g.total += y.nw;
      g.names.push(y.name);
      m.set(y.cat, g);
    }
    return [...m.entries()].sort((a, b) => b[1].total - a[1].total);
  }, [withTop]);
  const sum = groups.reduce((a, [, g]) => a + g.total, 0);
  return (
    <Frame
      eyebrow="WHERE THE MONEY COMES FROM"
      title="The 22 richest YouTubers' wealth, by main source"
      lede="Estimated net worth added up by each creator's main source of wealth."
      source="Source: Visionary Talks grouping of Celebrity Net Worth's Aug 31, 2026 estimates by the wealth source each profile describes."
    >
      <label className="rg-check">
        <input type="checkbox" checked={withTop} onChange={(e) => setWithTop(e.target.checked)} />
        Include MrBeast ($2.6B)
      </label>
      <div className="rg-treemap">
        {groups.map(([c, g]) => (
          <div
            key={c}
            className="rg-tile"
            style={{ flexGrow: g.total, background: catColors[c] }}
            title={`${c}: ${money(g.total)}`}
          >
            <strong>{c}</strong>
            <span>
              {money(g.total)} · {Math.round((g.total / sum) * 100)}%
            </span>
            <em>{g.names.join(", ")}</em>
          </div>
        ))}
      </div>
    </Frame>
  );
}

const deals: { year: number; who: string; platform: string; base: number; upside?: number; undisclosed?: boolean; note: string }[] = [
  { year: 2019, who: "Ninja", platform: "Microsoft Mixer", base: 30, note: "About $30M over three years; Mixer closed in 2020" },
  { year: 2019, who: "Shroud", platform: "Microsoft Mixer", base: 10, note: "Reportedly about $10M" },
  { year: 2023, who: "xQc", platform: "Kick", base: 70, upside: 30, note: "$70M guaranteed over two years, up to $100M with incentives" },
  { year: 2023, who: "Nickmercs", platform: "Kick", base: 10, note: "Reportedly about $10M" },
  { year: 2026, who: "Kai Cenat", platform: "Amazon", base: 0, upside: 125, undisclosed: true, note: "Up to $125M, multiyear; guaranteed share not disclosed" },
];

function StreamerDeals() {
  const max = 125;
  return (
    <Frame
      tone="dark"
      eyebrow="PLATFORM DEALS"
      title="The contracts that made streamers rich"
      lede="Solid bars are reported guaranteed or flat values; hatched bars are upside or undisclosed amounts."
      source="Source: Celebrity Net Worth (xQc, June 2023; Ninja; Kai Cenat, Dec 8, 2026, citing Variety); GigWise (Shroud, Nickmercs)."
    >
      <ol className="rg-bars rg-deals">
        {deals.map((d) => (
          <li key={d.who}>
            <div className="rg-bar-label">
              <strong>
                {d.who} <small>{d.year}</small>
              </strong>
              <span>{d.platform}</span>
            </div>
            <div className="rg-bar-track">
              {d.base ? (
                <span className="rg-bar-fill" style={{ width: `${(d.base / max) * 100}%`, background: "#a78bfa" }} />
              ) : null}
              {d.upside ? (
                <span className="rg-bar-fill is-pending" style={{ width: `${(d.upside / max) * 100}%`, background: "#a78bfa" }} />
              ) : null}
              <span className="rg-bar-value">
                {d.upside ? `up to ${money(d.base + d.upside)}` : money(d.base)}
              </span>
            </div>
            <p className="rg-bar-note">{d.note}</p>
          </li>
        ))}
      </ol>
    </Frame>
  );
}

export function ReportGraphic({ kind }: { kind: string }) {
  switch (kind) {
    case "tiktok-stack":
      return <TikTokStack />;
    case "tiktok-split":
      return <TikTokSplit />;
    case "spirit-breakup":
      return <SpiritBreakup />;
    case "spirit-holders":
      return <SpiritHolders />;
    case "spirit-financials":
      return <SpiritFinancials />;
    case "youtubers":
      return <CreatorRanking kind="youtubers" />;
    case "streamers":
      return <CreatorRanking kind="streamers" />;
    case "youtube-sources":
      return <YouTubeSources />;
    case "streamer-deals":
      return <StreamerDeals />;
    default:
      return null;
  }
}
