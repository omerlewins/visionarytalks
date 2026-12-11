"use client";

import { useState } from "react";
import { youngestBillionaires } from "@/lib/youngest-billionaires";
import "@/styles/rich-lists.css";

// /youngest-billionaires/ places this with <div id="yb-selfmade"></div>.
// The people are Forbes' 1 March 2026 under-30 list, self-made only; the
// record history is dated per entry.
const company = (s: string) =>
  /Mercor/.test(s)
    ? "Mercor"
    : /Cursor/.test(s)
      ? "Cursor"
      : /Lovable/.test(s)
        ? "Lovable"
        : /Polymarket/.test(s)
          ? "Polymarket"
          : /Kalshi/.test(s)
            ? "Kalshi"
            : /Scale/.test(s)
              ? "Scale AI"
              : s;
const sector = (c: string) =>
  c === "Polymarket" || c === "Kalshi" ? "markets" : "ai";

const records = [
  { year: "2008", who: "Mark Zuckerberg", age: 23, what: "Facebook. Set the self-made record that stood for over a decade." },
  { year: "2019", who: "Kylie Jenner", age: 21, what: "Kylie Cosmetics. Forbes withdrew her billionaire status in 2020 after Coty’s filings showed a smaller business.", flagged: true },
  { year: "2022", who: "Alexandr Wang", age: 25, what: "Scale AI. A $7.3 billion valuation made his 15% stake worth about $1 billion." },
  { year: "Oct 2025", who: "Shayne Coplan", age: 27, what: "Polymarket. Held the title for about 20 days." },
  { year: "Oct 2025", who: "Midha, Foody and Hiremath", age: 22, what: "Mercor’s $10 billion round made all three billionaires, younger than Zuckerberg in 2008." },
];
const womenRecords = [
  { year: "2025", who: "Lucy Guo", age: 30, what: "Scale AI co-founder.", link: "/leaders/lucy-guo/" },
  { year: "Dec 2025", who: "Luana Lopes Lara", age: 29, what: "Kalshi co-founder; the youngest self-made woman billionaire on Forbes’ 2026 list." },
];

export function YoungestSelfMade() {
  const people = youngestBillionaires.people
    .filter((p) => p.selfMade)
    .sort((a, b) => a.age - b.age || b.netWorthUSD_B - a.netWorthUSD_B);
  const [picked, setPicked] = useState(0);
  const current = people[picked];
  const max = Math.max(...people.map((p) => p.netWorthUSD_B));
  const minAge = 20;
  const maxAge = 30;
  return (
    <section className="rl rl-young" aria-labelledby="rl-young-title">
      <header className="rl-head">
        <span className="rl-eyebrow">SELF-MADE ONLY · FORBES · AS OF 1 MARCH 2026</span>
        <h2 id="rl-young-title">The {people.length} self-made billionaires under 30</h2>
        <p>
          Each dot is one founder, placed by age and sized by net worth. Blue is AI
          software; gold is prediction markets. Tap a dot or a name.
        </p>
      </header>
      <div className="rl-stage">
        <div className="rl-age-chart">
          <svg viewBox="0 0 600 260" role="group" aria-label="Self-made billionaires under 30 by age and net worth">
            {[20, 22, 24, 26, 28, 30].map((a) => {
              const x = 40 + ((a - minAge) / (maxAge - minAge)) * 530;
              return (
                <g key={a}>
                  <line x1={x} x2={x} y1={20} y2={225} className="rl-grid" />
                  <text x={x} y={248} textAnchor="middle" className="rl-axis-text">
                    {a}
                  </text>
                </g>
              );
            })}
            {people.map((p, i) => {
              const sameAge = people.filter((q) => q.age === p.age);
              const k = sameAge.indexOf(p);
              const x = 40 + ((p.age - minAge) / (maxAge - minAge)) * 530;
              const y = 200 - k * 44;
              const r = 8 + Math.sqrt(p.netWorthUSD_B / max) * 16;
              const c = company(p.sourceOfWealth);
              return (
                <g
                  key={p.name}
                  transform={`translate(${x} ${y})`}
                  className={`rl-bubble is-${sector(c)}${i === picked ? " is-active" : ""}`}
                  role="button"
                  tabIndex={0}
                  aria-pressed={i === picked}
                  aria-label={`${p.name}, ${p.age}, $${p.netWorthUSD_B}B, ${c}`}
                  onClick={() => setPicked(i)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      setPicked(i);
                    }
                  }}
                >
                  <circle r={r} />
                  <text dy=".35em" textAnchor="middle">
                    {p.name.split(" ").map((w) => w[0]).join("")}
                  </text>
                </g>
              );
            })}
          </svg>
          <p className="rl-axis-caption">Age on 1 March 2026</p>
        </div>
        <aside className="rl-card" aria-live="polite" aria-atomic="true">
          <span className="rl-eyebrow">
            AGE {current.age} · {current.citizenship.toUpperCase()}
          </span>
          <h3>{current.name}</h3>
          <p className="rl-big">${current.netWorthUSD_B.toFixed(1)}B</p>
          <span className={`rl-tag is-${sector(company(current.sourceOfWealth))}`}>
            {company(current.sourceOfWealth)}
          </span>
          <p className="rl-note">{current.sourceOfWealth}.</p>
        </aside>
      </div>
      <ol className="rl-chips" aria-label="Pick a founder">
        {people.map((p, i) => (
          <li key={p.name}>
            <button type="button" aria-pressed={i === picked} onClick={() => setPicked(i)}>
              {p.name} <small>{p.age}</small>
            </button>
          </li>
        ))}
      </ol>

      <div className="rl-records">
        <div>
          <h3>Who held the record: youngest self-made billionaire</h3>
          <ol className="rl-timeline">
            {records.map((r) => (
              <li key={r.who} className={r.flagged ? "is-flagged" : ""}>
                <span className="rl-eyebrow">{r.year}</span>
                <b>
                  {r.who}, {r.age}
                </b>
                <p>{r.what}</p>
              </li>
            ))}
          </ol>
        </div>
        <div>
          <h3>Youngest self-made woman billionaire</h3>
          <ol className="rl-timeline">
            {womenRecords.map((r) => (
              <li key={r.who}>
                <span className="rl-eyebrow">{r.year}</span>
                <b>
                  {r.link ? <a href={r.link}>{r.who}</a> : r.who}, {r.age}
                </b>
                <p>{r.what}</p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
