"use client";

import { useState } from "react";
import data from "@/data/richest-women-2026.json";
import "@/styles/rich-lists.css";

// /richest-women-in-the-world/ places these with <div id="vt-rl-women-ranking"></div>
// and <div id="vt-rl-women-share"></div>. Each list keeps its own Forbes date.
type ListKey = keyof typeof data.lists;
type Person = (typeof data.lists.world.people)[number];

const money = (b: number) =>
  `$${b.toLocaleString("en-US", { maximumFractionDigits: 1 })}B`;
const flag: Record<string, string> = {
  "United States": "US",
  France: "FR",
  Chile: "CL",
  Switzerland: "CH",
  India: "IN",
  China: "CN",
};

export function RichestWomenRanking() {
  const [key, setKey] = useState<ListKey>("world");
  const [picked, setPicked] = useState(0);
  const [hovered, setHovered] = useState<number | null>(null);
  const list = data.lists[key];
  const people = list.people as Person[];
  const current = people[hovered ?? picked] ?? people[0];
  const max = people[0].netWorthB;
  const total = people.reduce((t, p) => t + p.netWorthB, 0);
  const selfMade = people.filter((p) => p.selfMade).length;
  return (
    <section className="rl rl-women" aria-labelledby="rl-women-title">
      <header className="rl-head">
        <span className="rl-eyebrow">FORBES · {list.asOf.toUpperCase()}</span>
        <h2 id="rl-women-title">{list.title}</h2>
        <p>
          Switch between the world, America and self-made fortunes. Gold bars are
          self-made; silver bars were inherited or married into. Tap a name.
        </p>
      </header>
      <div className="rl-controls rl-tabs" role="tablist" aria-label="Choose a list">
        {(Object.keys(data.lists) as ListKey[]).map((k) => (
          <button
            key={k}
            type="button"
            role="tab"
            aria-selected={key === k}
            aria-pressed={key === k}
            onClick={() => {
              setKey(k);
              setPicked(0);
              setHovered(null);
            }}
          >
            {data.lists[k].label}
          </button>
        ))}
      </div>

      <div className="rl-stage">
        <ol className="rl-bars" aria-label={list.title}>
          {people.map((p, i) => (
            <li key={p.name} className={p === current ? "is-active" : ""}>
              <button
                type="button"
                onClick={() => setPicked(i)}
                onMouseEnter={() => setHovered(i)}
                onMouseLeave={() => setHovered(null)}
                onFocus={() => setHovered(i)}
                onBlur={() => setHovered(null)}
              >
                <span className="rl-dot-rank">{p.rank}</span>
                <span className="rl-bar-label">
                  <b>{p.name}</b>
                  <small>
                    {p.source} · {flag[p.country] ?? p.country}
                  </small>
                </span>
                <span className="rl-bar-track">
                  <i
                    className={p.selfMade ? "is-self" : "is-heir"}
                    style={{ width: `${Math.max(2, (p.netWorthB / max) * 100)}%` }}
                  />
                </span>
                <span className="rl-dot-value">{money(p.netWorthB)}</span>
              </button>
            </li>
          ))}
        </ol>
        <aside className="rl-card" aria-live="polite" aria-atomic="true">
          <span className="rl-eyebrow">
            NO. {current.rank} · {current.country.toUpperCase()}
          </span>
          <h3>{current.name}</h3>
          <p className="rl-big">{money(current.netWorthB)}</p>
          <span className={`rl-tag ${current.selfMade ? "is-self" : "is-heir"}`}>
            {current.selfMade ? "Self-made" : "Inherited or married"} · {current.source}
          </span>
          <dl>
            {current.age != null && (
              <div>
                <dt>Age</dt>
                <dd>{current.age}</dd>
              </div>
            )}
            <div>
              <dt>Share of top {people.length}</dt>
              <dd>{Math.round((current.netWorthB / total) * 100)}%</dd>
            </div>
          </dl>
          <p className="rl-note">{current.note}</p>
          {current.link && (
            <a className="rl-link" href={current.link}>
              Read more →
            </a>
          )}
        </aside>
      </div>
      <p className="rl-foot">
        These {people.length} women held {money(Math.round(total * 10) / 10)} combined;{" "}
        {selfMade} {selfMade === 1 ? "is" : "are"} self-made. Source:{" "}
        <a href={list.source.url}>{list.source.label}</a>.
      </p>
    </section>
  );
}

function Waffle({ filled, label }: { filled: number; label: string }) {
  return (
    <div className="rl-waffle" role="img" aria-label={label}>
      {Array.from({ length: 100 }, (_, i) => (
        <i key={i} className={i < filled ? "is-on" : ""} />
      ))}
    </div>
  );
}

export function RichestWomenShare() {
  const s = data.share;
  const womenPct = Math.round((s.women / s.billionaires) * 100);
  const selfPct = Math.round((s.womenSelfMade / s.women) * 100);
  return (
    <section className="rl rl-share" aria-labelledby="rl-share-title">
      <header className="rl-head">
        <span className="rl-eyebrow">FORBES WORLD’S BILLIONAIRES · {s.asOf.toUpperCase()}</span>
        <h2 id="rl-share-title">How rare a woman billionaire is</h2>
      </header>
      <div className="rl-share-grid">
        <figure>
          <Waffle filled={womenPct} label={`${womenPct} of every 100 billionaires are women`} />
          <figcaption>
            <strong>{s.women}</strong> of {s.billionaires.toLocaleString("en-US")} billionaires
            are women, about {womenPct} in 100. A year earlier it was {s.womenPrior}.
          </figcaption>
        </figure>
        <figure>
          <Waffle filled={selfPct} label={`${selfPct} of every 100 women billionaires are self-made`} />
          <figcaption>
            <strong>{s.womenSelfMade}</strong> of those {s.women} women are self-made,
            about {selfPct} in 100. The rest inherited or married into their fortunes.
          </figcaption>
        </figure>
      </div>
      <ol className="rl-timeline" aria-label="Who has been the richest woman in the world">
        {data.titleHistory.map((t) => (
          <li key={t.year + t.what}>
            <span className="rl-eyebrow">{t.year}</span>
            <b>{t.who}</b>
            <p>{t.what}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
