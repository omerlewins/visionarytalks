"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import data from "@/data/sports-pay.json";
import "@/styles/sports-pay-graphics.css";

// Interactive graphics for the December 2026 sports pay pages
// (/wnba-salaries/, /nfl-minimum-salary/, /nfl-practice-squad-salary/,
// /nfl-kicker-salary/, /mlb-minimum-salary/, /average-mlb-salary/,
// /mls-salaries/, and from Dec 15 /nfl-referee-salary/ and
// /highest-paid-nfl-coaches/). Article HTML places each with <div id="vt-sp-KIND"></div>;
// the marker pattern lives in LegacyContent, a server component (a value
// exported from this client module would reach it only as a reference).
// Every figure is in sports-pay.json with its source named on the page.

// League colors: validated categorical slots (dataviz palette, dark steps)
// against the #0e1726 panel surface.
const leagueColor: Record<string, string> = {
  nfl: "#338ced",
  mlb: "#e76624",
  mls: "#00a888",
  wnba: "#d28e05",
};
const ACCENT = "#f2b544";
const MUTED_BAR = "#5d6b82";

export const usd = (n: number) => `$${Math.round(n).toLocaleString("en-US")}`;
const short = (n: number) =>
  n >= 1e9
    ? `$${+(n / 1e9).toFixed(2)}B`
    : n >= 1e6
      ? `$${+(n / 1e6).toFixed(n >= 1e7 ? 1 : 2)}M`
      : n >= 1e3
        ? `$${+(n / 1e3).toFixed(n >= 1e5 ? 0 : 1)}K`
        : `$${n}`;

function useWidth(initial = 720) {
  const ref = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(initial);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(([entry]) =>
      setWidth(Math.max(300, Math.round(entry.contentRect.width))),
    );
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return { ref, width };
}

export function Frame({
  id,
  eyebrow,
  title,
  intro,
  source,
  children,
}: {
  id: string;
  eyebrow: string;
  title: string;
  intro: string;
  source: string;
  children: React.ReactNode;
}) {
  return (
    <section className="sp" aria-labelledby={`sp-${id}-title`}>
      <header className="sp-head">
        <span className="sp-eyebrow">{eyebrow}</span>
        <p className="sp-title" id={`sp-${id}-title`} role="heading" aria-level={3}>
          {title}
        </p>
        <p className="sp-intro">{intro}</p>
      </header>
      {children}
      <p className="sp-source">{source}</p>
    </section>
  );
}

export function Toggle<T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: T;
  options: [T, string][];
  onChange: (v: T) => void;
}) {
  return (
    <div className="sp-toggle" role="group" aria-label={label}>
      <span>{label}</span>
      {options.map(([v, text]) => (
        <button
          key={v}
          type="button"
          aria-pressed={value === v}
          onClick={() => onChange(v)}
        >
          {text}
        </button>
      ))}
    </div>
  );
}

type Row = {
  key: string;
  label: string;
  sub?: string;
  value: number;
  display?: string;
  color?: string;
  ghost?: number; // a lighter comparison bar behind the main one
  ghostLabel?: string;
};

// Horizontal bars: value labels in text ink, color carries identity only.
export function Bars({
  rows,
  max,
  marker,
  onPick,
  picked,
}: {
  rows: Row[];
  max?: number;
  marker?: { value: number; label: string };
  onPick?: (key: string) => void;
  picked?: string;
}) {
  const top = max ?? Math.max(...rows.map((r) => Math.max(r.value, r.ghost ?? 0)));
  const pct = (v: number) => `${Math.max(0.6, (v / top) * 100)}%`;
  return (
    <ol className="sp-bars">
      {rows.map((r) => (
        <li
          key={r.key}
          className={picked === r.key ? "is-picked" : undefined}
          onMouseEnter={onPick ? () => onPick(r.key) : undefined}
        >
          <span className="sp-bar-label">
            <b>{r.label}</b>
            {r.sub && <small>{r.sub}</small>}
          </span>
          <span className="sp-bar-track">
            {r.ghost != null && (
              <i
                className="sp-bar-ghost"
                style={{ width: pct(r.ghost) }}
                title={r.ghostLabel}
              />
            )}
            <i
              className="sp-bar-fill"
              style={{ width: pct(r.value), background: r.color ?? ACCENT }}
            />
            {marker && (
              <em
                className="sp-bar-marker"
                style={{ left: `${(marker.value / top) * 100}%` }}
                aria-hidden="true"
              />
            )}
          </span>
          <span className="sp-bar-value">{r.display ?? usd(r.value)}</span>
        </li>
      ))}
      {marker && (
        <li className="sp-bar-marker-key" aria-hidden="true">
          <span />
          <span>
            <em /> {marker.label}
          </span>
          <span />
        </li>
      )}
    </ol>
  );
}

type Series = {
  key: string;
  label: string;
  color: string;
  values: (number | null)[];
  dashedFrom?: number; // index from which the line is a projection
};

// One-axis line chart with a crosshair and tooltip.
function Lines({
  years,
  series,
  log = false,
  height = 300,
  format = short,
  markers = [],
}: {
  years: number[];
  series: Series[];
  log?: boolean;
  height?: number;
  format?: (n: number) => string;
  markers?: { value: number; label: string; color: string }[];
}) {
  const { ref, width } = useWidth();
  const [hover, setHover] = useState<number | null>(null);
  const pad = { l: 58, r: 16, t: 14, b: 30 };
  const w = width - pad.l - pad.r;
  const h = height - pad.t - pad.b;
  const all = [
    ...series.flatMap((s) => s.values.filter((v): v is number => v != null)),
    ...markers.map((m) => m.value),
  ];
  const lo = log ? Math.min(...all) * 0.8 : 0;
  const hi = Math.max(...all) * 1.08;
  // Rounded so server and browser render identical coordinates.
  const r1 = (n: number) => Math.round(n * 10) / 10;
  const y = (v: number) =>
    r1(
      log
        ? pad.t + h - ((Math.log10(v) - Math.log10(lo)) / (Math.log10(hi) - Math.log10(lo))) * h
        : pad.t + h - (v / hi) * h,
    );
  const x0 = years[0];
  const x1 = years[years.length - 1];
  const x = (yr: number) => r1(pad.l + ((yr - x0) / (x1 - x0 || 1)) * w);
  const ticks = log
    ? [1e4, 1e5, 1e6, 1e7, 1e8].filter((t) => t >= lo && t <= hi)
    : linearTicks(hi / 1.08);
  const xTicks = pickYearTicks(years, width);
  const path = (s: Series, from: number, to: number) =>
    s.values
      .map((v, i) => (v == null || i < from || i > to ? null : `${x(years[i])},${y(v)}`))
      .filter(Boolean)
      .join(" ");
  const onMove = (e: React.PointerEvent<SVGSVGElement>) => {
    const box = e.currentTarget.getBoundingClientRect();
    const px = ((e.clientX - box.left) / box.width) * width;
    let best = 0;
    years.forEach((yr, i) => {
      if (Math.abs(x(yr) - px) < Math.abs(x(years[best]) - px)) best = i;
    });
    setHover(best);
  };
  const hi2 = hover ?? years.length - 1;
  return (
    <div className="sp-chart" ref={ref}>
      <svg
        viewBox={`0 0 ${width} ${height}`}
        width="100%"
        height={height}
        role="img"
        aria-label={series.map((s) => s.label).join(" and ") + " by year"}
        onPointerMove={onMove}
        onPointerLeave={() => setHover(null)}
      >
        {ticks.map((t) => (
          <g key={t}>
            <line x1={pad.l} x2={width - pad.r} y1={y(t || lo || 1)} y2={y(t || lo || 1)} className="sp-grid" />
            <text x={pad.l - 8} y={y(t || lo || 1) + 4} className="sp-axis" textAnchor="end">
              {format(t)}
            </text>
          </g>
        ))}
        {xTicks.map((yr) => (
          <text key={yr} x={x(yr)} y={height - 8} className="sp-axis" textAnchor="middle">
            {yr}
          </text>
        ))}
        {markers.map((m) => (
          <g key={m.label}>
            <line
              x1={pad.l}
              x2={width - pad.r}
              y1={y(m.value)}
              y2={y(m.value)}
              stroke={m.color}
              strokeDasharray="4 4"
              strokeWidth={1.5}
            />
            <text x={pad.l + 6} y={y(m.value) - 6} className="sp-axis sp-axis-strong">
              {m.label}: {format(m.value)}
            </text>
          </g>
        ))}
        {series.map((s) => {
          const split = s.dashedFrom ?? s.values.length;
          return (
            <g key={s.key}>
              <polyline points={path(s, 0, split - 1)} fill="none" stroke={s.color} strokeWidth={2} />
              {split < s.values.length && (
                <polyline
                  points={path(s, split - 1, s.values.length - 1)}
                  fill="none"
                  stroke={s.color}
                  strokeWidth={2}
                  strokeDasharray="5 5"
                />
              )}
            </g>
          );
        })}
        <line x1={x(years[hi2])} x2={x(years[hi2])} y1={pad.t} y2={pad.t + h} className="sp-cross" />
        {series.map((s) =>
          s.values[hi2] == null ? null : (
            <circle
              key={s.key}
              cx={x(years[hi2])}
              cy={y(s.values[hi2]!)}
              r={5}
              fill={s.color}
              stroke="#0e1726"
              strokeWidth={2}
            />
          ),
        )}
      </svg>
      <div className="sp-tip" aria-live="polite">
        <b>
          {years[hi2]}
          {series.some((s) => s.dashedFrom != null && hi2 >= s.dashedFrom) ? " (projected)" : ""}
        </b>
        {series.map((s) =>
          s.values[hi2] == null ? null : (
            <span key={s.key}>
              <i style={{ background: s.color }} /> {s.label}: {usd(s.values[hi2]!)}
            </span>
          ),
        )}
      </div>
      <ul className="sp-legend">
        {series.map((s) => (
          <li key={s.key}>
            <i style={{ background: s.color }} /> {s.label}
          </li>
        ))}
      </ul>
    </div>
  );
}
// 0 and round steps (1, 2, 2.5 or 5 x 10^k) up to the data maximum.
function linearTicks(max: number) {
  const raw = max / 4;
  const p = Math.pow(10, Math.floor(Math.log10(raw)));
  const step = [1, 2, 2.5, 5, 10].map((m) => m * p).find((v) => v >= raw)!;
  return Array.from({ length: Math.floor(max / step) + 1 }, (_, i) => i * step);
}
function pickYearTicks(years: number[], width: number) {
  const n = width < 480 ? 4 : 7;
  if (years.length <= n) return years;
  const step = (years[years.length - 1] - years[0]) / (n - 1);
  const picked = Array.from({ length: n }, (_, i) =>
    years.reduce((a, b) =>
      Math.abs(b - (years[0] + step * i)) < Math.abs(a - (years[0] + step * i)) ? b : a,
    ),
  );
  return [...new Set(picked)];
}

/* WNBA 1: the 2025 to 2026 jump */
function WnbaJump() {
  const [key, setKey] = useState("avg");
  const m = data.wnbaJump.find((r) => r.key === key)!;
  const factor = m.y2026 / m.y2025;
  return (
    <Frame
      id="wnba-jump"
      eyebrow="THE NEW CBA"
      title="WNBA pay before and after the 2026 deal"
      intro="Pick a measure. The grey bar is 2025 under the old agreement; the gold bar is 2026 under the new one."
      source="Sources: WNBA announcement of the 2026-2032 CBA (March 20, 2026); CBS Sports CBA explainer; Spotrac and Her Hoop Stats for 2025 figures."
    >
      <Toggle
        label="Measure"
        value={key}
        options={data.wnbaJump.map((r) => [r.key, r.label] as [string, string])}
        onChange={setKey}
      />
      <div className="sp-jump">
        <div className="sp-jump-num">
          <strong>{factor.toFixed(1)}x</strong>
          <span>
            {m.label.toLowerCase()}, 2025 to 2026
          </span>
        </div>
        <Bars
          max={m.y2026}
          rows={[
            { key: "2025", label: "2025", sub: "Old CBA", value: m.y2025, color: MUTED_BAR },
            { key: "2026", label: "2026", sub: "New CBA", value: m.y2026, color: ACCENT },
          ]}
        />
      </div>
      <p className="sp-note">{m.note}</p>
    </Frame>
  );
}

/* WNBA 2: highest-paid players, filterable by team */
const teamName = Object.fromEntries(data.wnbaTeams.map(([c, n]) => [c, n as string]));
function WnbaPlayers() {
  const [team, setTeam] = useState("ALL");
  const [all, setAll] = useState(false);
  const players = data.wnbaPlayers as [string, string, number][];
  const rows = players
    .map(([name, code, pay], i) => ({ name, code, pay, rank: i < 40 ? i + 1 : null }))
    .filter((p) => (team === "ALL" ? p.rank != null : p.code === team))
    .filter((p, i) => all || team !== "ALL" || i < 15);
  return (
    <Frame
      id="wnba-players"
      eyebrow="WHO EARNS THE MOST"
      title="The 40 highest-paid WNBA players in 2026"
      intro="Three players sit on the $1.4 million supermax. Pick a team to see its best-paid players, including stars on rookie deals."
      source="Source: Her Hoop Stats 2026 salary data (cap hits), checked December 11, 2026. Rookie-scale figures for Clark, Bueckers and Fudd: Her Hoop Stats, Heavy and Front Office Sports."
    >
      <label className="sp-select">
        <span>Team</span>
        <select value={team} onChange={(e) => setTeam(e.target.value)}>
          <option value="ALL">Top 40, all teams</option>
          {data.wnbaTeams.map(([c, n]) => (
            <option key={c} value={c as string}>
              {n}
            </option>
          ))}
        </select>
      </label>
      <Bars
        max={1400000}
        marker={{ value: 583000, label: "League average, $583,000" }}
        rows={rows.map((p) => ({
          key: p.name,
          label: (p.rank ? `${p.rank}. ` : "") + p.name,
          sub: teamName[p.code],
          value: p.pay,
          color: p.pay >= 1400000 ? ACCENT : p.pay >= 1190000 ? "#c9952f" : "#9a7a3c",
        }))}
      />
      {team === "ALL" && (
        <button type="button" className="sp-more" onClick={() => setAll(!all)} aria-expanded={all}>
          {all ? "Show the top 15" : "Show all 40 players"}
        </button>
      )}
    </Frame>
  );
}

/* WNBA 3: team payrolls against the $7M cap */
function WnbaTeams() {
  const [sort, setSort] = useState<"pay" | "name">("pay");
  const teams = [...(data.wnbaTeams as [string, string, number][])].sort((a, b) =>
    sort === "pay" ? b[2] - a[2] : a[1].localeCompare(b[1]),
  );
  return (
    <Frame
      id="wnba-teams"
      eyebrow="TEAM PAYROLLS"
      title="Every WNBA payroll against the $7 million cap"
      intro="Six teams sit slightly over the cap line, which the rules allow through exceptions. Portland and Washington have the most room."
      source="Source: Her Hoop Stats 2026 team salary summary (total cap hits), checked December 11, 2026."
    >
      <Toggle label="Sort" value={sort} options={[["pay", "By payroll"], ["name", "A to Z"]]} onChange={setSort} />
      <Bars
        max={7400000}
        marker={{ value: 7000000, label: "Salary cap, $7,000,000" }}
        rows={teams.map(([code, name, pay]) => ({
          key: code,
          label: name,
          sub: pay > 7000000 ? `${short(pay - 7000000)} over the cap` : `${short(7000000 - pay)} under`,
          value: pay,
          color: pay > 7000000 ? ACCENT : "#3f8fd9",
        }))}
      />
    </Frame>
  );
}

/* WNBA 4: supermax and minimum, 2020 to 2032 */
function WnbaHistory() {
  const h = data.wnbaHistory;
  const idx = h.years.indexOf(h.projectedFrom);
  return (
    <Frame
      id="wnba-history"
      eyebrow="THE LONG VIEW"
      title="WNBA supermax and minimum salary, 2020 to 2032"
      intro="Six years of 3% raises, then one jump. Dashed lines are the league's own projections for the final year of the deal."
      source="Sources: Spotrac WNBA maximum salaries (2020 CBA); CBS Sports and WNBA (2026 and 2032 projections: supermax over $2.4M, minimum from $340,000)."
    >
      <Lines
        years={h.years}
        series={[
          { key: "max", label: "Supermax", color: leagueColor.wnba, values: h.supermax, dashedFrom: idx },
          { key: "min", label: "Minimum (entry tier)", color: "#338ced", values: h.minimum, dashedFrom: idx },
        ]}
      />
    </Frame>
  );
}

/* NFL 1: minimum salary by credited seasons, any year 2020-2030 */
function NflMinimum() {
  const m = data.nflMinimum;
  const [yi, setYi] = useState(m.years.indexOf(2026));
  const year = m.years[yi];
  return (
    <Frame
      id="nfl-min"
      eyebrow="NFL MINIMUM SALARY"
      title={`NFL minimum salary in ${year}, by experience`}
      intro="Drag the slider to any year of the current CBA. The weekly figure is the season minimum split over the 18 weekly game checks."
      source="Source: NFL-NFLPA Collective Bargaining Agreement, Article 26, Section 1(a), via Over the Cap."
    >
      <div className="sp-slider">
        <label htmlFor="sp-nfl-year">League year</label>
        <input
          id="sp-nfl-year"
          type="range"
          min={0}
          max={m.years.length - 1}
          value={yi}
          onChange={(e) => setYi(+e.target.value)}
        />
        <output htmlFor="sp-nfl-year">{year}</output>
      </div>
      <Bars
        max={1480000}
        rows={m.tiers.map((t) => ({
          key: t.short,
          label: t.label,
          sub: `${usd(t.values[yi] / 18)} a week`,
          value: t.values[yi],
          color: leagueColor.nfl,
        }))}
      />
      <p className="sp-note">
        A rookie earns {usd(m.tiers[0].values[yi])} in {year}
        {yi > 0 ? `, up ${usd(m.tiers[0].values[yi] - m.tiers[0].values[0])} from 2020` : ""}.
      </p>
    </Frame>
  );
}

/* NFL 2: practice squad pay calculator */
function PracticeSquad() {
  const p = data.practiceSquad;
  const [kind, setKind] = useState<"fixed" | "vetMin" | "vetMax">("fixed");
  const [weeks, setWeeks] = useState(18);
  const [ups, setUps] = useState(0);
  const i = p.years.indexOf(2026);
  const weekly = p[kind][i];
  const rookieActiveWeek = data.nflMinimum.tiers[0].values[i] / 18;
  const total = weekly * (weeks - ups) + rookieActiveWeek * ups;
  return (
    <Frame
      id="nfl-ps"
      eyebrow="CALCULATOR"
      title="What a practice squad player makes in 2026"
      intro="Choose the player type, how many weeks he stays on the squad and how many times he is elevated for a game."
      source="Source: NFL CBA Article 33 (practice squad pay scale) and Article 26 (active roster minimum), via Over the Cap. Elevated weeks use the rookie minimum ($885,000 / 18)."
    >
      <Toggle
        label="Player"
        value={kind}
        options={[
          ["fixed", "0-2 seasons"],
          ["vetMin", "Veteran, minimum"],
          ["vetMax", "Veteran, maximum"],
        ]}
        onChange={setKind}
      />
      <div className="sp-slider">
        <label htmlFor="sp-ps-weeks">Weeks on squad</label>
        <input id="sp-ps-weeks" type="range" min={1} max={18} value={weeks} onChange={(e) => { setWeeks(+e.target.value); setUps(Math.min(ups, 3, +e.target.value)); }} />
        <output htmlFor="sp-ps-weeks">{weeks}</output>
      </div>
      <div className="sp-slider">
        <label htmlFor="sp-ps-ups">Game elevations</label>
        <input id="sp-ps-ups" type="range" min={0} max={Math.min(3, weeks)} value={ups} onChange={(e) => setUps(+e.target.value)} />
        <output htmlFor="sp-ps-ups">{ups}</output>
      </div>
      <div className="sp-stats">
        <div>
          <strong>{usd(total)}</strong>
          <span>season pay</span>
        </div>
        <div>
          <strong>{usd(weekly)}</strong>
          <span>per practice squad week</span>
        </div>
        <div>
          <strong>{usd(rookieActiveWeek)}</strong>
          <span>per elevated week (rookie rate)</span>
        </div>
      </div>
      <Lines
        height={240}
        years={p.years}
        series={[
          { key: "vmax", label: "Veteran maximum, weekly", color: leagueColor.mlb, values: p.vetMax },
          { key: "vmin", label: "Veteran minimum, weekly", color: leagueColor.wnba, values: p.vetMin },
          { key: "fixed", label: "0-2 seasons, weekly", color: leagueColor.nfl, values: p.fixed },
        ]}
      />
    </Frame>
  );
}

/* NFL 3: every kicker's contract */
function Kickers() {
  const [measure, setMeasure] = useState<"apy" | "gtd">("apy");
  const ks = data.kickers as [string, string, number, number][];
  const sorted = [...ks].sort((a, b) => (measure === "apy" ? b[2] - a[2] : b[3] - a[3]));
  return (
    <Frame
      id="nfl-kickers"
      eyebrow="EVERY KICKER"
      title="What every NFL kicker is paid"
      intro="Average per year (APY) is the contract's total value divided by its years. Switch to guarantees to see who is actually protected."
      source="Source: Over the Cap kicker contracts, checked December 11, 2026. Excludes two kickers on short-term or prorated deals."
    >
      <Toggle label="Show" value={measure} options={[["apy", "Average per year"], ["gtd", "Guaranteed money"]]} onChange={setMeasure} />
      <Bars
        marker={measure === "apy" ? { value: 885000, label: "Rookie minimum, $885,000" } : undefined}
        rows={sorted.map(([name, team, apy, gtd], i) => ({
          key: name + team,
          label: `${i + 1}. ${name}`,
          sub: team,
          value: measure === "apy" ? apy : gtd,
          display: measure === "apy" ? short(apy) : gtd ? short(gtd) : "None",
          color: leagueColor.nfl,
        }))}
      />
    </Frame>
  );
}

/* NFL: the 15 head coaches with a reported salary */
function Coaches() {
  const [show, setShow] = useState<"all" | "new">("all");
  const cs = data.nflCoaches as [string, string, number, number, boolean][];
  const rows = cs.filter((c) => show === "all" || c[4]);
  return (
    <Frame
      id="nfl-coaches"
      eyebrow="HEAD COACHES"
      title="The highest-paid NFL head coaches in 2026"
      intro="Reported total pay a year. Teams do not publish coaching contracts, so only 15 of the 32 coaches have a reported figure. Gold bars are coaches hired in the January 2026 cycle."
      source="Source: Sportico figures as published by Front Office Sports, updated November 3, 2026. John Harbaugh's deal: ESPN, January 2026."
    >
      <Toggle
        label="Show"
        value={show}
        options={[
          ["all", "All 15"],
          ["new", "Hired in 2026"],
        ]}
        onChange={setShow}
      />
      <Bars
        max={20000000}
        rows={rows.map(([name, team, pay, since, isNew]) => ({
          key: name,
          label: name,
          sub: `${team}, since ${since}`,
          value: pay,
          display: short(pay),
          color: isNew ? ACCENT : leagueColor.nfl,
        }))}
      />
    </Frame>
  );
}

/* NFL officials: pay over time, and against players and coaches */
function Refs({ start = "history" }: { start?: "history" | "ladder" }) {
  const [view, setView] = useState<"history" | "ladder">(start);
  const r = data.nflRefs;
  return (
    <Frame
      id={`nfl-refs-${start}`}
      eyebrow={view === "history" ? "OFFICIALS' PAY" : "PAY LADDER"}
      title={
        view === "history"
          ? "Average NFL official pay, 2011 to 2025"
          : "An NFL official vs the players and coaches on the field"
      }
      intro={
        view === "history"
          ? "Average pay for the league's game officials. The 2025 bar shows the lower reported figure; the lighter bar behind it is ESPN's higher one. The 2026 deal's raises have not been published."
          : "Same scale for everyone. The average official earns less than half of a rookie's minimum salary."
      }
      source={
        view === "history"
          ? "Sources: ESPN reporting on the 2012 agreement and CBS News (2011, 2013, 2019); Pro Football Talk, March 28, 2026, and ESPN, March 30, 2026 (2025)."
          : "Sources: Pro Football Talk (officials, 2025); NFL CBA Article 26 (minimums); Sportico via Front Office Sports (coaches); Over the Cap (Mahomes)."
      }
    >
      <Toggle
        label="View"
        value={view}
        options={[
          ["history", "Over time"],
          ["ladder", "Vs players and coaches"],
        ]}
        onChange={setView}
      />
      {view === "history" ? (
        <Bars
          max={400000}
          rows={r.history.map((h) => ({
            key: h.key,
            label: h.label,
            sub: h.sub,
            value: h.value,
            ghost: "high" in h ? h.high : undefined,
            ghostLabel: "high" in h ? `ESPN: ${usd(h.high as number)}` : undefined,
            display: "high" in h ? `${short(h.value)}-${short(h.high as number)}` : short(h.value),
            color: leagueColor.nfl,
          }))}
        />
      ) : (
        <Bars
          rows={r.ladder.map((l) => ({
            key: l.key,
            label: l.label,
            sub: l.sub,
            value: l.value,
            display: short(l.value),
            color: l.key === "ref" ? ACCENT : leagueColor.nfl,
          }))}
        />
      )}
    </Frame>
  );
}

/* MLB: minimum and average salary since 1967 */
function MlbHistory({ focus }: { focus: "min" | "avg" }) {
  const m = data.mlb;
  const [view, setView] = useState<"dollars" | "log" | "ratio">(focus === "min" ? "dollars" : "log");
  const ratio = m.average.map((a, i) => a / m.minimum[i]);
  const years = focus === "min" ? [...m.years, 2026] : m.years;
  const minimum = focus === "min" ? [...m.minimum, m.min2026] : m.minimum;
  const average = focus === "min" ? [...m.average, null] : m.average;
  return (
    <Frame
      id={`mlb-${focus}`}
      eyebrow="SINCE 1967"
      title={
        focus === "min"
          ? "MLB minimum salary, 1967 to 2026, and what each side wants next"
          : "Average MLB salary vs the minimum, 1967 to 2025"
      }
      intro={
        view === "ratio"
          ? "How many minimum salaries the average player earns. It peaked at 11.5 in 2002; by 2025 it was 6.2, because the minimum has risen faster than the average."
          : view === "log"
            ? "Log scale: equal steps mean equal percentage growth, so you can compare the 1970s with today."
            : "Dollars, not adjusted for inflation. Dashed lines are the two proposals on the table in the lockout."
      }
      source="Sources: MLB Players Association figures as published by the AP (1967-2025; 1968 average not available; 2020 is full-season pay before the 60-game proration); 2026 minimum: AP; proposals: Bleacher Report and CBS Sports (December 2026) and MLB Trade Rumors (May 2026)."
    >
      <Toggle
        label="View"
        value={view}
        options={[
          ["dollars", "Dollars"],
          ["log", "Log scale"],
          ["ratio", "Average ÷ minimum"],
        ]}
        onChange={setView}
      />
      {view === "ratio" ? (
        <Lines
          years={m.years}
          format={(n) => `${n.toFixed(1)}x`}
          series={[{ key: "ratio", label: "Average salary as a multiple of the minimum", color: leagueColor.mlb, values: ratio }]}
        />
      ) : (
        <Lines
          years={years}
          log={view === "log"}
          markers={
            focus === "min" && view === "dollars"
              ? m.proposals.map((p, i) => ({ value: p.value, label: p.who, color: i ? "#00a888" : "#338ced" }))
              : []
          }
          series={[
            ...(focus === "avg" || view === "log"
              ? [{ key: "avg", label: "Average salary", color: leagueColor.mlb, values: average }]
              : []),
            { key: "min", label: "Minimum salary", color: "#338ced", values: minimum },
          ]}
        />
      )}
    </Frame>
  );
}

/* MLS: top 10 earners, base vs guaranteed */
function MlsTop() {
  const rows = data.mlsTop as [string, string, number, number][];
  const [measure, setMeasure] = useState<"gtd" | "base">("gtd");
  const sorted = [...rows].sort((a, b) => (measure === "gtd" ? b[3] - a[3] : b[2] - a[2]));
  return (
    <Frame
      id="mls-top"
      eyebrow="TOP OF THE LEAGUE"
      title="The 10 highest-paid MLS players in 2026"
      intro="Guaranteed compensation adds signing and guaranteed bonuses to base salary, spread over the contract. Lionel Messi alone earns more than the entire payroll of most clubs."
      source="Source: MLS Players Association 2026 Salary Guide (contracts as of April 16, 2026), via Sports Illustrated, May 12, 2026."
    >
      <Toggle label="Show" value={measure} options={[["gtd", "Guaranteed compensation"], ["base", "Base salary"]]} onChange={setMeasure} />
      <Bars
        marker={{ value: 688816, label: "League average guaranteed pay, $688,816" }}
        rows={sorted.map(([name, club, base, gtd]) => ({
          key: name,
          label: name,
          sub: club,
          value: measure === "gtd" ? gtd : base,
          display: short(measure === "gtd" ? gtd : base),
          color: leagueColor.mls,
        }))}
      />
    </Frame>
  );
}

/* MLS minimums over time */
function MlsMinimum() {
  const m = data.mlsMinimum;
  return (
    <Frame
      id="mls-min"
      eyebrow="THE FLOOR"
      title="MLS minimum salary, 2019 to 2026"
      intro="Senior roster players (slots 21 to 24 and the senior roster) and reserve players (slots 25 to 30, age 24 or younger) have separate minimums."
      source="Sources: MLS 2026 and 2025 roster rules; AP (2019); MLS-MLSPA 2021 CBA announcement (2021); Statista (2022). Years without a verified figure are left out."
    >
      <Lines
        height={260}
        years={m.years}
        series={[
          { key: "senior", label: "Senior minimum", color: leagueColor.mls, values: m.senior },
          { key: "reserve", label: "Reserve minimum", color: "#338ced", values: m.reserve },
        ]}
      />
    </Frame>
  );
}

/* Every league side by side */
function Leagues({ start = "min" }: { start?: "min" | "top" | "cap" }) {
  const [measure, setMeasure] = useState<"min" | "top" | "cap">(start);
  const rows = useMemo(
    () =>
      [...data.leagues].sort((a, b) => b[measure] - a[measure]),
    [measure],
  );
  const note = (l: (typeof data.leagues)[number]) =>
    measure === "min" ? l.minNote : measure === "top" ? l.topNote : l.capNote;
  return (
    <Frame
      id="leagues"
      eyebrow="LEAGUE VS LEAGUE"
      title="How pro sports pay compares in 2026"
      intro="The same measure for four US leagues. MLB has no salary cap, so its bar shows the biggest payroll instead."
      source="Sources: NFL CBA and Over the Cap; AP opening-day salary study (April 2026); MLS 2026 roster rules and MLSPA salary guide; WNBA 2026 CBA announcement."
    >
      <Toggle
        label="Compare"
        value={measure}
        options={[
          ["min", "Minimum salary"],
          ["top", "Highest-paid player"],
          ["cap", "Team cap or payroll"],
        ]}
        onChange={setMeasure}
      />
      <Bars
        rows={rows.map((l) => ({
          key: l.key,
          label: l.name,
          sub: note(l),
          value: l[measure],
          display: short(l[measure]),
          color: leagueColor[l.key],
        }))}
      />
    </Frame>
  );
}

export function SportsPayGraphic({ kind }: { kind: string }) {
  switch (kind) {
    case "wnba-jump":
      return <WnbaJump />;
    case "wnba-players":
      return <WnbaPlayers />;
    case "wnba-teams":
      return <WnbaTeams />;
    case "wnba-history":
      return <WnbaHistory />;
    case "nfl-min":
      return <NflMinimum />;
    case "nfl-ps":
      return <PracticeSquad />;
    case "nfl-kickers":
      return <Kickers />;
    case "nfl-coaches":
      return <Coaches />;
    case "nfl-refs":
      return <Refs />;
    case "nfl-ladder":
      return <Refs start="ladder" />;
    case "mlb-min":
      return <MlbHistory focus="min" />;
    case "mlb-avg":
      return <MlbHistory focus="avg" />;
    case "mls-top":
      return <MlsTop />;
    case "mls-min":
      return <MlsMinimum />;
    case "leagues":
      return <Leagues />;
    case "leagues-top":
      return <Leagues start="top" />;
    default:
      return null;
  }
}
