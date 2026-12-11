"use client";

import { useEffect, useMemo, useState } from "react";
import geo from "@/data/us-state-wealth.json";
import data from "@/data/richest-person-by-state-2026.json";
import "@/styles/rich-lists.css";

// /richest-person-in-every-state/ places this map with
// <div id="vt-rl-states-map"></div>. Figures: Forbes, The Richest Person in
// Every State 2026, net worths as of October 9, 2026.
type Row = (typeof data.states)[number];
type Mode = "fortune" | "industry" | "women";

const rows = data.states as Row[];
const industries = data.industries as Record<string, string>;
const industryColor: Record<string, string> = {
  tech: "#5fb3ff",
  finance: "#f2c14e",
  retail: "#ff8a65",
  industry: "#9ccc65",
  realestate: "#ba8cff",
  health: "#4dd0c4",
  sports: "#ff6fa8",
};
const edges = [1, 5, 20, 50, 150];
const bandColors = ["#2b3346", "#4a4632", "#7a6a35", "#b08d3a", "#e0b54a", "#ffe08a"];
const bandLabels = ["Under $1B", "$1B to $5B", "$5B to $20B", "$20B to $50B", "$50B to $150B", "$150B+"];
const band = (n: number | null) => (n == null ? -1 : edges.filter((e) => n >= e).length);
const money = (b: number | null) =>
  b == null
    ? "n/a"
    : b >= 1000
      ? `$${(b / 1000).toLocaleString("en-US", { maximumFractionDigits: 2 })}T`
      : b >= 1
        ? `$${b.toLocaleString("en-US", { maximumFractionDigits: 1 })}B`
        : `$${Math.round(b * 1000)}M`;
const small = ["CT", "DE", "MD", "MA", "NJ", "RI", "VT", "NH"];

export function RichestStatesMap() {
  const [mode, setMode] = useState<Mode>("fortune");
  const [selected, setSelected] = useState("TX");
  const [hovered, setHovered] = useState<string | null>(null);
  useEffect(() => {
    const fromHash = () => {
      const code = location.hash.match(/^#state-([a-z]{2})$/i)?.[1].toUpperCase();
      if (code && rows.some((r) => r.code === code)) setSelected(code);
    };
    fromHash();
    addEventListener("hashchange", fromHash);
    return () => removeEventListener("hashchange", fromHash);
  }, []);
  const ranked = useMemo(
    () =>
      rows
        .filter((r) => r.netWorthB != null)
        .sort((a, b) => b.netWorthB! - a.netWorthB! || a.state.localeCompare(b.state)),
    [],
  );
  const current = rows.find((r) => r.code === (hovered ?? selected))!;
  const rank = ranked.findIndex((r) => r.code === current.code) + 1;
  const smallest = ranked[ranked.length - 1].netWorthB!;
  const pathOf = Object.fromEntries(geo.states.map((s) => [s.code, s]));
  const fill = (r: Row) => {
    if (r.netWorthB == null) return "#1a2030";
    if (mode === "industry") return industryColor[r.industry!];
    if (mode === "women") return r.woman ? "#ff6fa8" : "#2f3a52";
    return bandColors[band(r.netWorthB)];
  };
  const darkText = (r: Row) =>
    mode === "fortune" ? band(r.netWorthB) >= 3 : mode === "industry" ? true : false;
  const choose = (code: string) => {
    setSelected(code);
    setHovered(null);
  };
  const logMin = Math.log10(0.5);
  const logMax = Math.log10(2000);
  const pos = (b: number) => ((Math.log10(b) - logMin) / (logMax - logMin)) * 100;
  const women = rows.filter((r) => r.woman).length;
  const tech = rows.filter((r) => r.industry === "tech").length;

  return (
    <section className="rl rl-states" aria-labelledby="rl-states-title">
      <header className="rl-head">
        <span className="rl-eyebrow">50 STATES · FORBES · NET WORTH AS OF OCT 9, 2026</span>
        <h2 id="rl-states-title">The richest person in every state</h2>
        <p>
          From Elon Musk’s estimated $1 trillion in Texas to $600 million in Alaska.
          Tap a state, or switch the map to see where the money comes from and
          where a woman holds the top spot.
        </p>
      </header>

      <div className="rl-controls" role="group" aria-label="Color the map by">
        <span>Color by</span>
        {(
          [
            ["fortune", "Size of fortune"],
            ["industry", "Industry"],
            ["women", `Women (${women})`],
          ] as [Mode, string][]
        ).map(([m, label]) => (
          <button key={m} type="button" aria-pressed={mode === m} onClick={() => setMode(m)}>
            {label}
          </button>
        ))}
        <label className="rl-select">
          <span>State</span>
          <select value={selected} onChange={(e) => choose(e.target.value)}>
            {rows.map((r) => (
              <option key={r.code} value={r.code}>
                {r.state}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="rl-stage">
        <div className="rl-canvas">
          <svg viewBox="0 0 975 610" role="group" aria-label="Map of the richest person in each US state. Select a state for details.">
            {rows.map((r) => {
              const g = pathOf[r.code];
              const active = r.code === current.code;
              return (
                <g key={r.code}>
                  <path
                    d={g.path}
                    fill={fill(r)}
                    className={`rl-state${active ? " is-active" : ""}`}
                    role="button"
                    tabIndex={0}
                    aria-pressed={selected === r.code}
                    aria-label={`${r.state}: ${r.person ?? "not identified"}${r.netWorthB != null ? `, ${money(r.netWorthB)}${r.each ? " each" : ""}` : ""}`}
                    onMouseEnter={() => setHovered(r.code)}
                    onMouseLeave={() => setHovered(null)}
                    onFocus={() => setHovered(r.code)}
                    onBlur={() => setHovered(null)}
                    onClick={() => choose(r.code)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        choose(r.code);
                      }
                    }}
                  >
                    <title>{`${r.state}: ${r.person ?? "not identified"} ${money(r.netWorthB)}`}</title>
                  </path>
                  {!small.includes(r.code) && r.code !== "DC" && (
                    <text
                      x={g.x}
                      y={g.y}
                      dy=".35em"
                      textAnchor="middle"
                      className={darkText(r) ? "is-dark" : ""}
                    >
                      {r.code}
                    </text>
                  )}
                </g>
              );
            })}
          </svg>
          <div className="rl-small" aria-label="Small states">
            <span>Small states</span>
            {small.map((code) => (
              <button key={code} type="button" aria-pressed={selected === code} onClick={() => choose(code)}>
                {code}
              </button>
            ))}
          </div>
          <div className="rl-legend" aria-label="Map key">
            {mode === "fortune" &&
              bandLabels.map((l, i) => (
                <span key={l}>
                  <i style={{ background: bandColors[i] }} />
                  {l}
                </span>
              ))}
            {mode === "industry" &&
              Object.entries(industries).map(([k, l]) => (
                <span key={k}>
                  <i style={{ background: industryColor[k] }} />
                  {l} <b>{rows.filter((r) => r.industry === k).length}</b>
                </span>
              ))}
            {mode === "women" && (
              <>
                <span>
                  <i style={{ background: "#ff6fa8" }} />A woman is richest <b>{women}</b>
                </span>
                <span>
                  <i style={{ background: "#2f3a52" }} />A man is richest <b>{rows.length - women - 1}</b>
                </span>
              </>
            )}
          </div>
        </div>

        <aside className="rl-card" aria-live="polite" aria-atomic="true">
          <span className="rl-eyebrow">{current.state.toUpperCase()}</span>
          <h3>{current.person ?? "Not identified"}</h3>
          {current.netWorthB != null ? (
            <>
              <p className="rl-big">
                {money(current.netWorthB)}
                {current.each && <small> each</small>}
              </p>
              <span
                className="rl-tag"
                style={{ background: industryColor[current.industry!] }}
              >
                {current.source}
              </span>
              <dl>
                <div>
                  <dt>Rank</dt>
                  <dd>
                    #{rank} <small>of {ranked.length}</small>
                  </dd>
                </div>
                <div>
                  <dt>vs smallest</dt>
                  <dd>
                    {Math.round(current.netWorthB / smallest).toLocaleString("en-US")}x{" "}
                    <small>Alaska</small>
                  </dd>
                </div>
              </dl>
            </>
          ) : null}
          <p className="rl-note">{current.note}</p>
          {current.link && (
            <a className="rl-link" href={current.link}>
              Read more →
            </a>
          )}
        </aside>
      </div>

      <div className="rl-strip">
        <h3>All 49 fortunes on one scale</h3>
        <p>
          Log scale: each step to the right is ten times more money. {tech} of the 50
          state leaders made their money in technology.
        </p>
        <div className="rl-axis" aria-hidden="true">
          {[1, 10, 100, 1000].map((t) => (
            <span key={t} style={{ left: `${pos(t)}%` }}>
              {money(t)}
            </span>
          ))}
        </div>
        <ol className="rl-dots">
          {ranked.map((r, i) => (
            <li key={r.code} className={r.code === current.code ? "is-active" : ""}>
              <button
                type="button"
                onClick={() => choose(r.code)}
                onMouseEnter={() => setHovered(r.code)}
                onMouseLeave={() => setHovered(null)}
              >
                <span className="rl-dot-rank">{i + 1}</span>
                <span className="rl-dot-label">
                  <b>{r.code}</b> {r.person}
                </span>
                <span className="rl-dot-track">
                  <i
                    style={{
                      width: `${pos(r.netWorthB!)}%`,
                      background: mode === "fortune" ? bandColors[band(r.netWorthB)] : fill(r),
                    }}
                  />
                </span>
                <span className="rl-dot-value">
                  {money(r.netWorthB)}
                  {r.each ? " ea." : ""}
                </span>
              </button>
            </li>
          ))}
        </ol>
      </div>

      <details className="rl-method">
        <summary>Sources and method</summary>
        <p>
          Every figure is from{" "}
          <a href={data.source.url}>{data.source.label}</a>, published October 14,
          2026, and cross-checked against{" "}
          <a href={data.crossCheck.url}>{data.crossCheck.label}</a>. Forbes assigns
          each person to the state it treats as their primary residence. Family
          fortunes are shown as Forbes lists them. Where two people tie (Alaska,
          Mississippi), each is worth the amount shown. Forbes did not name a
          leader for South Dakota. Industry groups are Visionary Talks’ own,
          based on Forbes’ source of wealth.
        </p>
      </details>
    </section>
  );
}
