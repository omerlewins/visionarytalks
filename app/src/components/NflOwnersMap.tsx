"use client";

import { useMemo, useState } from "react";
import geo from "@/data/us-state-wealth.json";
import data from "@/data/nfl-owners.json";
import "@/styles/nfl-owners-map.css";

// /nfl-owners/ places this map with <div id="vt-nfl-owners-map"></div>.
// Team values: Forbes, September 9, 2026. Owner net worth: dated Forbes-based
// estimates named per team in nfl-owners.json. Stadium points are projected
// with the same Albers USA projection as the state outlines (975 x 610).
type Team = (typeof data.teams)[number];
type Measure = "netWorth" | "value";
type Filter = "ALL" | "AFC" | "NFC";

const howLabel: Record<string, string> = {
  bought: "Bought the team",
  inherited: "Family inheritance",
  public: "Owned by fans",
};
const money = (b: number | null | undefined) =>
  b == null
    ? "n/a"
    : b >= 1
      ? `$${b.toLocaleString("en-US", { maximumFractionDigits: 2 })}B`
      : `$${Math.round(b * 1000)}M`;
const priceMoney = (m: number | null) =>
  m == null
    ? null
    : m >= 1000
      ? `$${(m / 1000).toLocaleString("en-US", { maximumFractionDigits: 3 })}B`
      : m >= 1
        ? `$${m.toLocaleString("en-US", { maximumFractionDigits: 1 })}M`
        : `$${Math.round(m * 1e6).toLocaleString("en-US")}`;
const multiple = (t: Team) =>
  t.priceM ? Math.round((t.value * 1000) / t.priceM) : null;

export function NflOwnersMap() {
  const [measure, setMeasure] = useState<Measure>("netWorth");
  const [filter, setFilter] = useState<Filter>("ALL");
  const [selected, setSelected] = useState("DEN");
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
  // Square-root scale so area tracks money; Walton's $126B would otherwise
  // swallow the map, so net worth is capped visually at 40B and flagged.
  const cap = measure === "netWorth" ? 40 : max;
  const radius = (t: Team) => {
    const v = metric(t);
    if (v == null) return 5;
    return 5 + Math.sqrt(Math.min(v, cap) / cap) * (measure === "netWorth" ? 24 : 15);
  };
  const shown = (t: Team) => filter === "ALL" || t.conf === filter;
  const rank = ranked.findIndex((t) => t.code === current.code) + 1;
  const choose = (code: string) => {
    setSelected(code);
    setHovered(null);
  };
  const mult = multiple(current);
  const drawOrder = [...teams].sort((a, b) => radius(b) - radius(a));

  return (
    <section className="nfl-map" aria-labelledby="nfl-map-title">
      <header className="nfl-map-head">
        <span className="nfl-eyebrow">
          32 TEAMS · 32 OWNERS · CHECKED DECEMBER 1, 2026
        </span>
        <h2 id="nfl-map-title">Who owns every NFL team</h2>
        <p>
          Each circle is a stadium. Size shows{" "}
          {measure === "netWorth"
            ? "the controlling owner’s estimated net worth"
            : "Forbes’ 2026 team value"}
          ; color shows how the owner got the team. Tap any team.
        </p>
      </header>

      <div className="nfl-map-controls">
        <div role="group" aria-label="Size circles by">
          <span>Size by</span>
          <button type="button" aria-pressed={measure === "netWorth"} onClick={() => setMeasure("netWorth")}>
            Owner net worth
          </button>
          <button type="button" aria-pressed={measure === "value"} onClick={() => setMeasure("value")}>
            Team value
          </button>
        </div>
        <div role="group" aria-label="Show conference">
          <span>Show</span>
          {(["ALL", "AFC", "NFC"] as Filter[]).map((f) => (
            <button key={f} type="button" aria-pressed={filter === f} onClick={() => setFilter(f)}>
              {f === "ALL" ? "All 32" : f}
            </button>
          ))}
        </div>
      </div>

      <div className="nfl-map-stage">
        <div className="nfl-map-canvas">
          <svg viewBox="0 0 975 610" role="group" aria-label="Map of NFL stadiums sized by owner wealth. Select a team for details.">
            <defs>
              <radialGradient id="nfl-glow" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#f5c451" stopOpacity="0.55" />
                <stop offset="100%" stopColor="#f5c451" stopOpacity="0" />
              </radialGradient>
            </defs>
            <g className="nfl-states" aria-hidden="true">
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
                  className={`nfl-pin is-${t.how}${active ? " is-active" : ""}${shown(t) ? "" : " is-dim"}`}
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
                  {active && <circle r={r + 18} fill="url(#nfl-glow)" className="nfl-halo" />}
                  <circle r={r} className={metric(t) == null ? "nfl-dot is-na" : "nfl-dot"} />
                  {(r > 13 || active) && (
                    <text dy=".35em" textAnchor="middle">
                      {t.code}
                    </text>
                  )}
                </g>
              );
            })}
          </svg>
          <div className="nfl-legend" aria-label="Color key">
            {Object.entries(howLabel).map(([k, label]) => (
              <span key={k}>
                <i className={`is-${k}`} />
                {label}{" "}
                <b>{teams.filter((t) => t.how === k).length}</b>
              </span>
            ))}
          </div>
        </div>

        <aside className={`nfl-card is-${current.how}`} aria-live="polite" aria-atomic="true">
          <span className="nfl-eyebrow">
            {current.conf} · {current.city}
          </span>
          <h3>{current.team}</h3>
          <p className="nfl-owner">{current.owner}</p>
          <span className={`nfl-tag is-${current.how}`}>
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
              <small>Forbes, Sept 2026</small>
            </div>
            <div>
              <dt>Price paid</dt>
              <dd>{current.price}</dd>
            </div>
            <div>
              <dt>{mult ? "Value vs price" : "Rank"}</dt>
              <dd>
                {mult
                  ? `${mult.toLocaleString("en-US")}x`
                  : `#${rank} of 32`}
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
          <p className="nfl-note">{current.note}</p>
          {mult && <p className="nfl-rank">#{rank} of 32 by {measure === "netWorth" ? "owner net worth" : "team value"}</p>}
        </aside>
      </div>

      <div className="nfl-bars">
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
                  <span className="nfl-bar-rank">{v == null ? "–" : i + 1}</span>
                  <span className="nfl-bar-label">
                    <b>{t.owner}</b>
                    <small>{t.team}</small>
                  </span>
                  <span className="nfl-bar-track">
                    <i
                      className={`is-${t.how}`}
                      style={{ width: `${v == null ? 0 : Math.max(1.5, (v / max) * 100)}%` }}
                    />
                  </span>
                  <span className="nfl-bar-value">{money(v)}</span>
                </button>
              </li>
            );
          })}
        </ol>
      </div>

      <details className="nfl-method">
        <summary>Sources and method</summary>
        <p>
          Team values, revenue and operating income are from{" "}
          <a href={data.valueSource.url}>{data.valueSource.label}</a>. Forbes
          values are enterprise values (equity plus net debt). Owner net worth
          uses the dated Forbes-based estimate named on each card; family figures
          are for the person or family named. Owners who are worth little beyond
          their team are often underestimated because published figures lag the
          2026 jump in team values. The Bengals, the Irsay sisters and the fan-owned
          Packers have no current published estimate and are not ranked. Purchase
          prices are as reported at the time, not adjusted for inflation. On the
          map, net worth circles are capped at $40B so Rob Walton’s $126B fortune
          does not cover the Rockies. Shared stadiums (MetLife, SoFi) are nudged
          apart so both teams can be selected.
        </p>
      </details>
    </section>
  );
}
