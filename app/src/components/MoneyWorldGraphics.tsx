"use client";

import { useEffect, useRef, useState } from "react";
import data from "@/data/money-world-graphics.json";
import "@/styles/money-world-graphics.css";

// Interactive graphics for /how-much-money-is-there-in-the-world/.
// Article HTML places each one with <div id="vt-mw-KIND"></div>; the
// marker pattern lives in LegacyContent, a server component (a value
// exported from this client module would reach it only as a reference).

const trillions = (n: number, digits = 1) =>
  `$${n.toLocaleString("en-US", {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  })}T`;
const dollars = (n: number) => `$${Math.round(n).toLocaleString("en-US")}`;
const ladderLabel = (v: number) => trillions(v, Number.isInteger(v) ? 0 : 1);
const roughDollars = (n: number) =>
  n >= 1e6
    ? `$${(n / 1e6).toFixed(1)} million`
    : `$${(Math.round(n / 100) * 100).toLocaleString("en-US")}`;

// Chart width follows the container so axis text stays readable on phones.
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

function Frame({
  eyebrow,
  title,
  intro,
  children,
  source,
  id,
}: {
  eyebrow: string;
  title: string;
  intro: string;
  children: React.ReactNode;
  source: string;
  id: string;
}) {
  return (
    <section className="mw" aria-labelledby={`${id}-title`}>
      <header className="mw-head">
        <span className="mw-eyebrow">{eyebrow}</span>
        <p className="mw-title" id={`${id}-title`} role="heading" aria-level={3}>
          {title}
        </p>
        <p className="mw-intro">{intro}</p>
      </header>
      {children}
      <p className="mw-source">{source}</p>
    </section>
  );
}

function Toggle<T extends string>({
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
    <div className="mw-toggle" role="group" aria-label={label}>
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

/* 1. Every measure drawn to scale, with an animated zoom. */
const ladder = data.ladder;
const layerColor: Record<string, string> = {
  cash: "#f7d774",
  m1: "#d9a521",
  m2: "#b0891f",
  world: "#86691c",
  debt: "#3fa077",
  wealth: "#2b7d5d",
  derivatives: "#1d5c45",
};
const BOX = 600;
const maxValue = Math.max(...ladder.map((l) => l.value));
const side = (v: number) => BOX * Math.sqrt(v / maxValue);

function ScaleGraphic() {
  const [index, setIndex] = useState(3);
  const [view, setView] = useState(BOX);
  const viewRef = useRef(BOX);
  const playing = useRef<number | null>(null);
  const [isPlaying, setPlaying] = useState(false);
  const layer = ladder[index];
  const target = Math.min(BOX, side(layer.value) * 1.45);

  useEffect(() => {
    const from = viewRef.current;
    const reduce =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (reduce || from === target) {
      viewRef.current = target;
      setView(target);
      return;
    }
    let raf = 0;
    const start = performance.now();
    const ms = 900;
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / ms);
      const e = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
      // Interpolate in log space so the zoom feels even at every scale.
      const v = Math.exp(Math.log(from) + (Math.log(target) - Math.log(from)) * e);
      viewRef.current = v;
      setView(v);
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target]);

  useEffect(
    () => () => {
      if (playing.current) window.clearInterval(playing.current);
    },
    [],
  );

  const stop = () => {
    if (playing.current) window.clearInterval(playing.current);
    playing.current = null;
    setPlaying(false);
  };
  const play = () => {
    if (isPlaying) return stop();
    setPlaying(true);
    setIndex(0);
    let i = 0;
    playing.current = window.setInterval(() => {
      i += 1;
      if (i >= ladder.length) return stop();
      setIndex(i);
    }, 1900);
  };
  const choose = (i: number) => {
    stop();
    setIndex(i);
  };

  const cash = ladder[0].value;
  const perPerson = layer.value * 1e12 / data.worldPopulation2024;
  const font = view * 0.032;
  return (
    <Frame
      id="mw-scale"
      eyebrow="DRAWN TO SCALE · CHECKED DECEMBER 3, 2026"
      title="All the money in the world, from your wallet to Wall Street"
      intro="Each square's area is its size in US dollars. Tap a measure, or press play to zoom out from cash to derivatives."
      source="Sources: Federal Reserve H.4.1 and H.6, ECB, People's Bank of China, Bank of Japan (October to November 2026), World Bank (2024), IIF (June 2026), UBS Global Wealth Report 2026, BIS via ISDA (December 2025). Squares overlap because the measures overlap: cash is part of M1, M1 part of M2."
    >
      <div className="mw-scale">
        <div className="mw-scale-canvas">
          <svg
            viewBox={`0 ${BOX - view} ${view} ${view}`}
            role="img"
            aria-label={`Squares drawn to scale. ${layer.label}: ${trillions(layer.value)} is ${Math.round(layer.value / cash)} times all the cash.`}
          >
            <rect x={0} y={BOX - view} width={view} height={view} className="mw-scale-bg" />
            {[...ladder]
              .map((l, i) => ({ l, i }))
              .reverse()
              .map(({ l, i }) => {
                const s = side(l.value);
                const on = i === index;
                return (
                  <g
                    key={l.id}
                    className={`mw-sq${on ? " is-on" : ""}${i > index ? " is-out" : ""}`}
                    onClick={() => choose(i)}
                  >
                    <rect
                      x={0}
                      y={BOX - s}
                      width={s}
                      height={s}
                      fill={layerColor[l.id]}
                      stroke={on ? "#ffffff" : "#0b1a12"}
                      strokeWidth={view * (on ? 0.008 : 0.004)}
                    />
                    {s > view * 0.12 && (
                      <text
                        x={s - font * 0.5}
                        y={BOX - s + font * 1.3}
                        fontSize={font}
                        textAnchor="end"
                        className={i >= 3 ? "is-light" : ""}
                      >
                        {ladderLabel(l.value)}
                      </text>
                    )}
                  </g>
                );
              })}
          </svg>
          <span className="mw-scale-zoom">
            {view < BOX - 1
              ? `Zoomed in ${Math.round(BOX / view)}x`
              : "Full scale"}
          </span>
        </div>
        <div className="mw-scale-card" aria-live="polite">
          <span className={`mw-chip ${layer.world ? "" : "is-gold"}`}>
            {["debt", "wealth", "derivatives"].includes(layer.id)
              ? "Not money"
              : "Money"}
          </span>
          <strong className="mw-big">{trillions(layer.value)}</strong>
          <span className="mw-card-label">{layer.label}</span>
          <span className="mw-card-scope">{layer.scope}</span>
          <dl>
            <div>
              <dt>As of</dt>
              <dd>{layer.asOf}</dd>
            </div>
            <div>
              <dt>Versus all the cash</dt>
              <dd>
                {index === 0
                  ? "The baseline"
                  : `${(layer.value / cash).toFixed(layer.value / cash < 20 ? 1 : 0)}x bigger`}
              </dd>
            </div>
            {layer.world && (
              <div>
                <dt>Per person on Earth</dt>
                <dd>{dollars(perPerson)}</dd>
              </div>
            )}
            <div>
              <dt>Source</dt>
              <dd>{layer.source}</dd>
            </div>
          </dl>
          <p>{layer.note}</p>
          <div className="mw-scale-nav">
            <button
              type="button"
              onClick={() => choose(Math.max(0, index - 1))}
              disabled={index === 0}
              aria-label="Smaller measure"
            >
              ←
            </button>
            <button type="button" className="mw-play" onClick={play}>
              {isPlaying ? "■ Stop" : "▶ Zoom out"}
            </button>
            <button
              type="button"
              onClick={() => choose(Math.min(ladder.length - 1, index + 1))}
              disabled={index === ladder.length - 1}
              aria-label="Bigger measure"
            >
              →
            </button>
          </div>
        </div>
      </div>
      <ol className="mw-steps">
        {ladder.map((l, i) => (
          <li key={l.id}>
            <button
              type="button"
              aria-pressed={i === index}
              onClick={() => choose(i)}
            >
              <i style={{ background: layerColor[l.id] }} />
              <span>{l.label}</span>
              <b>{ladderLabel(l.value)}</b>
            </button>
          </li>
        ))}
      </ol>
    </Frame>
  );
}

/* Shared hover helper: nearest index from pointer x. */
function useHover(count: number, left: number, width: number, vbWidth: number) {
  const [hover, setHover] = useState<number | null>(null);
  const onMove = (e: React.PointerEvent<SVGSVGElement>) => {
    const box = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - box.left) / box.width) * vbWidth;
    const i = Math.round(((x - left) / width) * (count - 1));
    setHover(Math.max(0, Math.min(count - 1, i)));
  };
  return { hover, onMove, clear: () => setHover(null) };
}
const niceStep = (max: number, ticks = 4) => {
  const raw = max / ticks;
  const p = Math.pow(10, Math.floor(Math.log10(raw)));
  const n = raw / p;
  return (n <= 1 ? 1 : n <= 2 ? 2 : n <= 2.5 ? 2.5 : n <= 5 ? 5 : 10) * p;
};

/* 2. World broad money since 1960. */
function HistoryGraphic() {
  const [mode, setMode] = useState<"total" | "person">("total");
  const rows = data.history;
  const { ref, width } = useWidth();
  const W = width,
    H = width < 520 ? 280 : 340,
    L = 50,
    R = 18,
    T = 24,
    B = 34;
  const w = W - L - R,
    h = H - T - B;
  const value = (r: (typeof rows)[number]) =>
    mode === "total" ? r.trillions : r.perPerson;
  const max = Math.max(...rows.map(value));
  const step = niceStep(max);
  const top = Math.ceil(max / step) * step;
  const x = (i: number) => L + (i / (rows.length - 1)) * w;
  const y = (v: number) => T + h - (v / top) * h;
  const line = rows.map((r, i) => `${i ? "L" : "M"}${x(i)},${y(value(r))}`).join("");
  const area = `${line}L${x(rows.length - 1)},${T + h}L${L},${T + h}Z`;
  const { hover, onMove, clear } = useHover(rows.length, L, w, W);
  const fmt = (v: number) =>
    mode === "total" ? trillions(v, v < 10 ? 1 : 0) : dollars(v);
  const notes = [
    { year: 2008, text: "Financial crisis" },
    { year: 2021, text: "Pandemic: +$29.6T in two years" },
  ];
  const r = hover !== null ? rows[hover] : null;
  return (
    <Frame
      id="mw-history"
      eyebrow="64 YEARS OF MONEY"
      title="World broad money grew 200-fold since 1960"
      intro="Broad money for the whole world in current US dollars, from World Bank data. Hover or tap to read any year."
      source="Source: World Bank, broad money (% of GDP) times GDP (current US$), world aggregates, 1960 to 2024. Per person uses World Bank population. Not adjusted for inflation."
    >
      <Toggle
        label="Show"
        value={mode}
        onChange={setMode}
        options={[
          ["total", "Total"],
          ["person", "Per person"],
        ]}
      />
      <div className="mw-chart" ref={ref}>
        <svg
          viewBox={`0 0 ${W} ${H}`}
          onPointerMove={onMove}
          onPointerLeave={clear}
          role="img"
          aria-label={`World broad money rose from ${fmt(value(rows[0]))} in 1960 to ${fmt(value(rows[rows.length - 1]))} in 2024.`}
        >
          <defs>
            <linearGradient id="mw-gold-fade" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#d9a521" stopOpacity="0.55" />
              <stop offset="1" stopColor="#d9a521" stopOpacity="0.02" />
            </linearGradient>
          </defs>
          {Array.from({ length: Math.round(top / step) + 1 }, (_, k) => k * step).map(
            (v) => (
              <g key={v} className="mw-grid">
                <line x1={L} x2={W - R} y1={y(v)} y2={y(v)} />
                <text x={L - 8} y={y(v) + 4} textAnchor="end">
                  {mode === "total" ? `$${v}T` : `$${v / 1000}K`}
                </text>
              </g>
            ),
          )}
          {rows.map(
            (row, i) =>
              row.year % (W < 520 ? 20 : 10) === 0 && (
                <text key={row.year} className="mw-axis" x={x(i)} y={H - 10} textAnchor="middle">
                  {row.year}
                </text>
              ),
          )}
          <path d={area} fill="url(#mw-gold-fade)" />
          <path d={line} className="mw-line" />
          {notes.map((n) => {
            const i = rows.findIndex((row) => row.year === n.year);
            const cx = x(i),
              cy = y(value(rows[i]));
            return (
              <g key={n.year} className="mw-note">
                <line x1={cx} x2={cx} y1={cy - 6} y2={cy - 44} />
                <circle cx={cx} cy={cy} r={4} />
                <text x={cx - 6} y={cy - 50} textAnchor="end">
                  {n.text}
                </text>
              </g>
            );
          })}
          {r && hover !== null && (
            <g className="mw-cross">
              <line x1={x(hover)} x2={x(hover)} y1={T} y2={T + h} />
              <circle cx={x(hover)} cy={y(value(r))} r={5} />
            </g>
          )}
        </svg>
        {r && hover !== null && (
          <div
            className="mw-tip"
            style={{ left: `${(x(hover) / W) * 100}%`, top: `${(y(value(r)) / H) * 100}%` }}
          >
            <b>{r.year}</b>
            <span>{trillions(r.trillions, r.trillions < 10 ? 1 : 0)} in total</span>
            <span>{dollars(r.perPerson)} per person</span>
            <span>{r.pctGdp}% of world GDP</span>
          </div>
        )}
      </div>
    </Frame>
  );
}

/* 3. Cash vs deposits in the four largest currency areas. */
const segColors = { cash: "#c29018", m1: "#2fa37a", m2: "#6b84f0" };
function BreakdownGraphic() {
  const [mode, setMode] = useState<"usd" | "share">("usd");
  const [tip, setTip] = useState<string | null>(null);
  const areas = [...data.areas].sort((a, b) => b.m2 - a.m2);
  const max = Math.max(...areas.map((a) => a.m2));
  return (
    <Frame
      id="mw-breakdown"
      eyebrow="WHERE THE MONEY SITS · OCTOBER 2026"
      title="Cash is the thin gold sliver. The rest is bank deposits."
      intro="Broad money in the four biggest currency areas, split into notes and coins, instant-access deposits, and savings."
      source="Sources: Federal Reserve H.4.1 and H.6, ECB BSI, People's Bank of China, Bank of Japan. Converted at Fed H.10 rates for October 30, 2026: $1.1163 per euro, 6.6538 yuan and 157.47 yen per dollar. US cash is all currency in circulation, so its split is approximate."
    >
      <div className="mw-controls">
        <Toggle
          label="Show"
          value={mode}
          onChange={setMode}
          options={[
            ["usd", "US dollars"],
            ["share", "Share of each"],
          ]}
        />
        <ul className="mw-legend">
          <li><i style={{ background: segColors.cash }} />Cash</li>
          <li><i style={{ background: segColors.m1 }} />Other M1 (checking)</li>
          <li><i style={{ background: segColors.m2 }} />Rest of M2 (savings)</li>
        </ul>
      </div>
      <div className="mw-bars">
        {areas.map((a) => {
          const parts = [
            { k: "cash", v: a.cash, label: "Cash" },
            { k: "m1", v: a.m1 - a.cash, label: "Other M1" },
            { k: "m2", v: a.m2 - a.m1, label: `Rest of ${a.m2Label}` },
          ] as const;
          const total = mode === "usd" ? max : a.m2;
          return (
            <div className="mw-bar-row" key={a.name}>
              <div className="mw-bar-label">
                <b>{a.name}</b>
                <span>
                  {trillions(a.m2)} {a.m2Label} · cash {((a.cash / a.m2) * 100).toFixed(0)}%
                </span>
              </div>
              <div className="mw-bar-track">
                {parts.map((p) => {
                  const key = `${a.name}-${p.k}`;
                  return (
                    <button
                      type="button"
                      key={p.k}
                      className={`mw-seg${tip === key ? " is-on" : ""}`}
                      style={{
                        width: `${(p.v / total) * 100}%`,
                        background: segColors[p.k],
                      }}
                      onPointerEnter={() => setTip(key)}
                      onPointerLeave={() => setTip(null)}
                      onFocus={() => setTip(key)}
                      onBlur={() => setTip(null)}
                      onClick={() => setTip(tip === key ? null : key)}
                      aria-label={`${a.name}, ${p.label}: ${trillions(p.v, 2)}, ${((p.v / a.m2) * 100).toFixed(1)}%`}
                    >
                      {tip === key && (
                        <span className="mw-seg-tip">
                          <b>{p.label}</b> {trillions(p.v, 2)} ·{" "}
                          {((p.v / a.m2) * 100).toFixed(1)}%
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </Frame>
  );
}

/* 4. UBS wealth pyramid: share of adults vs share of wealth. */
function PyramidGraphic() {
  const [on, setOn] = useState(0);
  const bands = data.bands;
  const b = bands[on];
  return (
    <Frame
      id="mw-pyramid"
      eyebrow="WHO OWNS THE WORLD'S WEALTH · END OF 2025"
      title="1.5% of adults own almost half of all personal wealth"
      intro="Each row is a wealth band. Left: how many of the world's adults are in it. Right: how much of the $518 trillion they own. Tap a row."
      source="Source: UBS Global Wealth Report 2026 (published June 30, 2026), 3.84 billion adults in 56 markets, wealth at December 31, 2025."
    >
      <div className="mw-pyr-head" aria-hidden>
        <span>Share of adults</span>
        <span />
        <span>Share of wealth</span>
      </div>
      <div className="mw-pyr">
        {bands.map((band, i) => (
          <button
            type="button"
            key={band.band}
            className={`mw-pyr-row${i === on ? " is-on" : ""}`}
            onClick={() => setOn(i)}
            onPointerEnter={() => setOn(i)}
            aria-pressed={i === on}
          >
            <span className="mw-pyr-side is-left">
              <em>{band.adultsPct}%</em>
              <i style={{ width: `${(band.adultsPct / 50) * 100}%` }} />
            </span>
            <span className="mw-pyr-name">{band.band}</span>
            <span className="mw-pyr-side is-right">
              <i style={{ width: `${(band.wealthPct / 50) * 100}%` }} />
              <em>{band.wealthPct}%</em>
            </span>
          </button>
        ))}
      </div>
      <p className="mw-pyr-read" aria-live="polite">
        <b>{b.band}:</b> {b.adults} adults ({b.adultsPct}%) hold {trillions(b.wealth, 1)}, or{" "}
        {b.wealthPct}% of all personal wealth. That is about{" "}
        {roughDollars((b.wealth * 1e12) / (Number.parseFloat(b.adults) * (b.adults.includes("billion") ? 1e9 : 1e6)))}{" "}
        per adult on average.
      </p>
    </Frame>
  );
}

/* 5. US wealth by group, 1989 to 2026. */
const groups = [
  { k: "top01", label: "Top 0.1%", color: "#f7d774" },
  { k: "next09", label: "Rest of top 1%", color: "#d9a521" },
  { k: "next9", label: "Next 9%", color: "#b0891f" },
  { k: "next40", label: "Next 40%", color: "#86691c" },
  { k: "bottom50", label: "Bottom 50%", color: "#5c4a1a" },
] as const;
function UsWealthGraphic() {
  const [mode, setMode] = useState<"share" | "usd">("share");
  const rows = data.usWealth;
  const { ref, width } = useWidth();
  const W = width,
    H = width < 520 ? 300 : 360,
    L = 52,
    R = 16,
    T = 18,
    B = 34;
  const w = W - L - R,
    h = H - T - B;
  const totals = rows.map((r) => groups.reduce((s, g) => s + r[g.k], 0));
  const top = mode === "share" ? 100 : Math.ceil(Math.max(...totals) / 25) * 25;
  const x = (i: number) => L + (i / (rows.length - 1)) * w;
  const y = (v: number) => T + h - (v / top) * h;
  const val = (i: number, k: (typeof groups)[number]["k"]) =>
    mode === "share" ? (rows[i][k] / totals[i]) * 100 : rows[i][k];
  // Stack from the bottom 50% up, so the richest sit on top.
  const stacked = [...groups].reverse();
  const bands = stacked.map((g, gi) => {
    const lower = rows.map((_, i) =>
      stacked.slice(0, gi).reduce((s, p) => s + val(i, p.k), 0),
    );
    const upper = rows.map((_, i) => lower[i] + val(i, g.k));
    const d =
      upper.map((v, i) => `${i ? "L" : "M"}${x(i)},${y(v)}`).join("") +
      lower
        .map((_, j) => {
          const i = rows.length - 1 - j;
          return `L${x(i)},${y(lower[i])}`;
        })
        .join("") +
      "Z";
    return { g, d, upper };
  });
  const { hover, onMove, clear } = useHover(rows.length, L, w, W);
  const i = hover ?? rows.length - 1;
  const ticks = mode === "share" ? [0, 25, 50, 75, 100] : [0, 50, 100, 150, 200].filter((v) => v <= top);
  return (
    <Frame
      id="mw-us-wealth"
      eyebrow="THE US, 1989 TO 2026"
      title="The richest 1% of Americans own a third of everything"
      intro="US household net worth split by wealth group, every quarter since 1989. Hover or tap to read a quarter."
      source="Source: Federal Reserve Distributional Financial Accounts, net worth by wealth percentile, 1989 Q3 to 2026 Q2 (released September 2026). Not adjusted for inflation."
    >
      <div className="mw-controls">
        <Toggle
          label="Show"
          value={mode}
          onChange={setMode}
          options={[
            ["share", "Share"],
            ["usd", "US dollars"],
          ]}
        />
        <ul className="mw-legend">
          {groups.map((g) => (
            <li key={g.k}>
              <i style={{ background: g.color }} />
              {g.label}
            </li>
          ))}
        </ul>
      </div>
      <div className="mw-chart mw-chart-split">
        <div ref={ref}>
        <svg
          viewBox={`0 0 ${W} ${H}`}
          onPointerMove={onMove}
          onPointerLeave={clear}
          role="img"
          aria-label="Stacked area chart of US net worth by wealth group since 1989."
        >
          {ticks.map((v) => (
            <g key={v} className="mw-grid">
              <line x1={L} x2={W - R} y1={y(v)} y2={y(v)} />
              <text x={L - 8} y={y(v) + 4} textAnchor="end">
                {mode === "share" ? `${v}%` : `$${v}T`}
              </text>
            </g>
          ))}
          {rows.map(
            (r, k) =>
              r.q.endsWith("Q4") &&
              Number(r.q.slice(0, 4)) % (W < 520 ? 10 : 5) === 0 && (
                <text key={r.q} className="mw-axis" x={x(k)} y={H - 10} textAnchor="middle">
                  {r.q.slice(0, 4)}
                </text>
              ),
          )}
          {bands.map(({ g, d }) => (
            <path key={g.k} d={d} fill={g.color} stroke="#0b1a12" strokeWidth={1.5} />
          ))}
          <g className="mw-cross">
            <line x1={x(i)} x2={x(i)} y1={T} y2={T + h} />
          </g>
        </svg>
        </div>
        <div className="mw-readout" aria-live="polite">
          <b>{rows[i].q.replace(" ", ", ")}</b>
          <span className="mw-readout-total">
            {trillions(totals[i], 1)} total
          </span>
          <ul>
            {groups.map((g) => (
              <li key={g.k}>
                <i style={{ background: g.color }} />
                <span>{g.label}</span>
                <span className="mw-readout-v">
                  <b>{((rows[i][g.k] / totals[i]) * 100).toFixed(1)}%</b>
                  <em>{trillions(rows[i][g.k], 1)}</em>
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </Frame>
  );
}

export function MoneyGraphic({ kind }: { kind: string }) {
  switch (kind) {
    case "scale":
      return <ScaleGraphic />;
    case "history":
      return <HistoryGraphic />;
    case "breakdown":
      return <BreakdownGraphic />;
    case "pyramid":
      return <PyramidGraphic />;
    case "us-wealth":
      return <UsWealthGraphic />;
    default:
      return null;
  }
}
