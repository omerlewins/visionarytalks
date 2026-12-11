"use client";

import { useMemo, useState } from "react";
import geo from "@/data/us-state-wealth.json";
import data from "@/data/mlb-owners.json";
import "@/styles/mlb-owners-map.css";

// /mlb-owners/ places this map with <div id="vt-mlb-owners-map"></div>.
// Team values: Forbes, March 20, 2026. Owner net worth: dated Forbes-based
// estimates named per team in mlb-owners.json. Ballpark points use the same
// Albers USA projection as the state outlines (975 x 610); Toronto, outside
// the US, uses that projection's lower-48 Albers component.
type Team = (typeof data.teams)[number];
type Measure = "netWorth" | "value";
type Filter = "ALL" | "AL" | "NL";

const howLabel: Record<string, string> = {
  bought: "Bought the team",
  inherited: "Family inheritance",
  public: "Public company",
};
const money = (b: number | null | undefined) =>
  b == null
    ? "n/a"
    : b >= 1
      ? `$${b.toLocaleString("en-US", { maximumFractionDigits: 2 })}B`
      : `$${Math.round(b * 1000)}M`;
const multiple = (t: Team) =>
  t.priceM ? (t.value * 1000) / t.priceM : null;
const fmtMultiple = (m: number) =>
  m >= 10
    ? `${Math.round(m).toLocaleString("en-US")}x`
    : `${m.toLocaleString("en-US", { maximumFractionDigits: 1 })}x`;

export function MlbOwnersMap() {
  const [measure, setMeasure] = useState<Measure>("netWorth");
  const [filter, setFilter] = useState<Filter>("ALL");
  const [selected, setSelected] = useState("NYM");
  const [hovered, setHovered] = useState<string | null>(null);
  const teams = data.teams as Team[];
  const current = teams.find((t) => t.code === (hovered ?? selected))!;
  const metric = (t: Team) => (measure === "netWorth" ? t.netWorth : t.value);
  const ranked = useMemo(
    () =>
      [...teams].sort(
        (a, b) =>
          (metric(b) ?? -1) - (metric(a) ?? -1) || a.team.localeCompare(b.team),
      ),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [measure],
  );
  const max = Math.max(...teams.map((t) => metric(t) ?? 0));
  // Square-root scale so area tracks money; Steve Cohen's $26.7B would
  // otherwise swallow the Northeast, so net worth is capped visually at $9B.
  const cap = measure === "netWorth" ? 9 : max;
  const radius = (t: Team) => {
    const v = metric(t);
    if (v == null) return 6;
    return 5 + Math.sqrt(Math.min(v, cap) / cap) * (measure === "netWorth" ? 19 : 17);
  };
  const shown = (t: Team) => filter === "ALL" || t.league === filter;
  const rank = ranked.findIndex((t) => t.code === current.code) + 1;
  const rankedCount = teams.filter((t) => metric(t) != null).length;
  const choose = (code: string) => {
    setSelected(code);
    setHovered(null);
  };
  const mult = multiple(current);
  const drawOrder = [...teams].sort((a, b) => radius(b) - radius(a));
  const pending = data.pending;
  const maxSale = Math.max(...data.sales.map((s) => s.priceB));

  return (
    <section className="mlb-map" aria-labelledby="mlb-map-title">
      <header className="mlb-map-head">
        <span className="mlb-eyebrow">
          30 TEAMS · 30 OWNERS · CHECKED DECEMBER 11, 2026
        </span>
        <h2 id="mlb-map-title">Who owns every MLB team</h2>
        <p>
          Each circle is a ballpark. Size shows{" "}
          {measure === "netWorth"
            ? "the controlling owner’s estimated net worth"
            : "Forbes’ 2026 team value"}
          ; color shows how the owner got the team. Tap any team.
        </p>
      </header>

      <div className="mlb-map-controls">
        <div role="group" aria-label="Size circles by">
          <span>Size by</span>
          <button type="button" aria-pressed={measure === "netWorth"} onClick={() => setMeasure("netWorth")}>
            Owner net worth
          </button>
          <button type="button" aria-pressed={measure === "value"} onClick={() => setMeasure("value")}>
            Team value
          </button>
        </div>
        <div role="group" aria-label="Show league">
          <span>Show</span>
          {(["ALL", "AL", "NL"] as Filter[]).map((f) => (
            <button key={f} type="button" aria-pressed={filter === f} onClick={() => setFilter(f)}>
              {f === "ALL" ? "All 30" : f === "AL" ? "American League" : "National League"}
            </button>
          ))}
        </div>
      </div>

      <div className="mlb-map-stage">
        <div className="mlb-map-canvas">
          <svg viewBox="0 0 975 610" role="group" aria-label="Map of MLB ballparks sized by owner wealth. Select a team for details.">
            <defs>
              <radialGradient id="mlb-glow" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#e9a15b" stopOpacity="0.55" />
                <stop offset="100%" stopColor="#e9a15b" stopOpacity="0" />
              </radialGradient>
            </defs>
            <g className="mlb-states" aria-hidden="true">
              {geo.states.map((s) => (
                <path key={s.code} d={s.path} />
              ))}
            </g>
            {drawOrder.map((t) => {
              const r = radius(t);
              const active = t.code === current.code;
              return (
                <g
                  key={t.code}
                  className={`mlb-pin is-${t.how}${active ? " is-active" : ""}${shown(t) ? "" : " is-dim"}`}
                  transform={`translate(${t.x} ${t.y})`}
                  role="button"
                  tabIndex={shown(t) ? 0 : -1}
                  aria-pressed={selected === t.code}
                  aria-label={`${t.team}: ${t.owner}. Owner net worth ${money(t.netWorth)}, team value ${money(t.value)}.`}
                  onMouseEnter={() => setHovered(t.code)}
                  onMouseLeave={() => setHovered(null)}
                  onFocus={() => setHovered(t.code)}
                  onBlur={() => setHovered(null)}
                  onClick={() => choose(t.code)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      choose(t.code);
                    }
                  }}
                >
                  {active && <circle r={r + 18} fill="url(#mlb-glow)" className="mlb-halo" />}
                  <circle r={r} className={metric(t) == null ? "mlb-dot is-na" : "mlb-dot"} />
                  {(r > 13 || active) && (
                    <text dy=".35em" textAnchor="middle">
                      {t.code}
                    </text>
                  )}
                </g>
              );
            })}
          </svg>
          <div className="mlb-legend" aria-label="Color key">
            {Object.entries(howLabel).map(([k, label]) => (
              <span key={k}>
                <i className={`is-${k}`} />
                {label}{" "}
                <b>{teams.filter((t) => t.how === k).length}</b>
              </span>
            ))}
          </div>
        </div>

        <aside className={`mlb-card is-${current.how}`} aria-live="polite" aria-atomic="true">
          <span className="mlb-eyebrow">
            {current.league} {current.division} · {current.city}
          </span>
          <h3>{current.team}</h3>
          <p className="mlb-owner">{current.owner}</p>
          <span className={`mlb-tag is-${current.how}`}>
            {howLabel[current.how]} · {current.since}
          </span>
          <dl>
            <div className="is-big">
              <dt>Owner net worth</dt>
              <dd>{money(current.netWorth)}</dd>
              <small>{current.netWorthSource}</small>
            </div>
            <div className="is-big">
              <dt>Team value 2026</dt>
              <dd>{money(current.value)}</dd>
              <small>
                Forbes, Mar 2026 · {current.change > 0 ? "+" : ""}
                {current.change}% in a year
              </small>
            </div>
            <div>
              <dt>Price paid</dt>
              <dd className="is-text">{current.price}</dd>
            </div>
            <div>
              <dt>{mult ? "Value vs price" : "Ballpark"}</dt>
              <dd className={mult ? undefined : "is-text"}>
                {mult ? fmtMultiple(mult) : current.park}
              </dd>
            </div>
            <div>
              <dt>Revenue 2025</dt>
              <dd>${current.revenue}M</dd>
            </div>
            <div>
              <dt>Money comes from</dt>
              <dd className="is-text">{current.wealth}</dd>
            </div>
          </dl>
          <p className="mlb-note">{current.note}</p>
          {current.code === pending.team && (
            <p className="mlb-pending">
              <b>Pending:</b> {pending.buyer} ({money(pending.buyerNetWorth)},{" "}
              {pending.buyerSource}) would become baseball’s richest owner if
              the other owners approve the sale.
            </p>
          )}
          {metric(current) != null && (
            <p className="mlb-rank">
              #{rank} of {rankedCount} by{" "}
              {measure === "netWorth" ? "owner net worth" : "team value"}
            </p>
          )}
        </aside>
      </div>

      <div className="mlb-bars">
        <h3>
          Ranked by {measure === "netWorth" ? "owner net worth" : "Forbes 2026 team value"}
        </h3>
        <ol>
          {ranked.map((t, i) => {
            const v = metric(t);
            return (
              <li
                key={t.code}
                className={`${t.code === current.code ? "is-active" : ""}${shown(t) ? "" : " is-dim"}`}
              >
                <button
                  type="button"
                  onClick={() => choose(t.code)}
                  onMouseEnter={() => setHovered(t.code)}
                  onMouseLeave={() => setHovered(null)}
                >
                  <span className="mlb-bar-rank">{v == null ? "–" : i + 1}</span>
                  <span className="mlb-bar-label">
                    <b>{t.owner}</b>
                    <small>{t.team}</small>
                  </span>
                  <span className="mlb-bar-track">
                    <i
                      className={`is-${t.how}`}
                      style={{ width: `${v == null ? 0 : Math.max(1.5, (v / max) * 100)}%` }}
                    />
                  </span>
                  <span className="mlb-bar-value">{money(v)}</span>
                </button>
              </li>
            );
          })}
        </ol>
      </div>

      <div className="mlb-sales">
        <h3>The biggest MLB team sales</h3>
        <p>Controlling-stake prices as reported, not adjusted for inflation.</p>
        <ol>
          {data.sales.map((s) => (
            <li key={s.team}>
              <span className="mlb-sale-year">{s.year}</span>
              <span>
                {s.team}
                <small>{s.buyer}</small>
              </span>
              <span className="mlb-bar-track">
                <i style={{ width: `${(s.priceB / maxSale) * 100}%` }} />
              </span>
              <b className="mlb-sale-price">
                ${s.priceB.toLocaleString("en-US", { maximumFractionDigits: 3 })}B
              </b>
            </li>
          ))}
          <li className="is-pending">
            <span className="mlb-sale-year">2026</span>
            <span>
              Los Angeles Angels
              <small>Stan Kroenke, pending</small>
            </span>
            <span className="mlb-bar-track">
              <i style={{ width: `${(4 / maxSale) * 100}%` }} />
            </span>
            <b className="mlb-sale-price">$4B+?</b>
          </li>
        </ol>
      </div>

      <details className="mlb-method">
        <summary>Sources and method</summary>
        <p>
          Team values, revenue and operating income are from{" "}
          <a href={data.valueSource.url}>{data.valueSource.label}</a>. Forbes
          values are enterprise values (equity plus net debt). Owner net worth
          uses the dated estimate named on each card: Forbes directly where
          available, otherwise Forbes figures as compiled by Front Office
          Sports (January 2026) or BetMGM (December 2026). Owners who are worth
          little beyond their team are often underestimated, so treat the
          smallest figures as floors. The Blue Jays and Braves belong to public
          companies and are not ranked. Purchase prices are as reported at the
          time, not adjusted for inflation. On the map, net worth circles are
          capped at $9B so Steve Cohen’s fortune does not cover New York, and
          the two New York, Chicago and Los Angeles teams are nudged apart so
          each can be selected. The Angels price is unconfirmed: reports range
          from about $4 billion to $4.5 billion.
        </p>
      </details>
    </section>
  );
}
