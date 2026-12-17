"use client";

import { useId, useState } from "react";
import data from "@/data/net-worth-by-age-2025.json";
import { Bars, Frame, Toggle, usd } from "./SportsPayGraphics";
import {
  groupForAge,
  parseMoney,
  percentileOf,
  short,
  type GroupKey,
} from "@/lib/net-worth-by-age";
import "@/styles/sports-pay-graphics.css";
import "@/styles/net-worth-by-age.css";

// Interactive graphics for /net-worth-by-age/. Article HTML places each with
// <div id="vt-nwa-KIND"></div>; the marker pattern lives in LegacyContent.
// Published medians and means are the Fed's SCF 2025 Table 2. The percentile
// grids (1st to 99th) are computed from the public SCF 2025 summary extract by
// growth/articles/2026-12-refresh-networth-age/scf2025_percentiles.py.

type Compare = "all" | "owner" | "renter";
type Group = (typeof data.groups)["all"];

const AGE_GROUPS: GroupKey[] = ["<35", "35-44", "45-54", "55-64", "65-74", "75+"];
const groups = data.groups as Record<GroupKey | "all", Group>;
const published = data.published as Record<
  GroupKey | "all",
  { median2022: number; median2025: number; mean2022: number; mean2025: number }
>;
const groupLabel = (g: GroupKey | "all") =>
  g === "all" ? "all ages" : g === "<35" ? "under 35" : g === "75+" ? "75 and older" : g.replace("-", " to ");
const rowLabel = (g: GroupKey) =>
  g === "<35" ? "Under 35" : g === "75+" ? "75 and older" : g.replace("-", " to ");
// Below this many surveyed households a comparison group is too thin to rank against.
const MIN_SAMPLE = 150;
const SOURCE =
  "Source: Federal Reserve, 2025 Survey of Consumer Finances (released October 9, 2026). Percentiles computed by Visionary Talks from the Fed's public summary extract, five implicates, survey weights, 2025 dollars.";

const signedUsd = (n: number) => (n < 0 ? `-${usd(-n)}` : usd(n));
const ordinal = (n: number) => {
  const r = n % 100;
  if (r >= 11 && r <= 13) return `${n}th`;
  return `${n}${["th", "st", "nd", "rd"][n % 10] ?? "th"}`;
};
function aheadText(p: number) {
  if (p < 1) return "fewer than 1%";
  if (p >= 99) return "more than 99%";
  return `about ${Math.floor(p)}%`;
}

const MILESTONES: [number, string][] = [
  [24, "the 25th percentile"],
  [49, "the median"],
  [74, "the top quarter"],
  [89, "the top 10%"],
  [94, "the top 5%"],
  [98, "the top 1%"],
];

const ASSETS: [string, string][] = [
  ["cash", "Cash, checking and savings"],
  ["retirement", "401(k), IRA and other retirement accounts"],
  ["invest", "Brokerage, stocks, crypto, business equity"],
  ["home", "Home value (what it would sell for)"],
  ["other", "Other property and vehicles"],
];
const DEBTS: [string, string][] = [
  ["mortgage", "Mortgage and home equity loans"],
  ["student", "Student loans"],
  ["car", "Car loans"],
  ["cards", "Credit cards and other debt"],
];

function Strip({ grid, value, pct }: { grid: number[]; value: number; pct: number }) {
  const ticks: [number, string][] = [
    [10, "10th"],
    [25, "25th"],
    [50, "Median"],
    [75, "75th"],
    [90, "90th"],
  ];
  const left = Math.min(99.5, Math.max(0.5, pct));
  return (
    <div className="nwa-strip" aria-hidden="true">
      <div className="nwa-strip-track">
        <span className="nwa-strip-fill" style={{ width: `${left}%` }} />
        {ticks.map(([p, label]) => (
          <span key={p} className="nwa-tick" style={{ left: `${p}%` }}>
            <small>{label}</small>
            <b>{short(grid[p - 1])}</b>
          </span>
        ))}
        <span className="nwa-you" style={{ left: `${left}%` }}>
          <em
            style={{
              transform: `translateX(${left < 12 ? "-8%" : left > 88 ? "-92%" : "-50%"})`,
            }}
          >
            You · {short(value)}
          </em>
        </span>
      </div>
    </div>
  );
}

/* 1: the calculator */
function Calculator() {
  const uid = useId();
  const [ageText, setAgeText] = useState("35");
  const [worthText, setWorthText] = useState("150,000");
  const [compare, setCompare] = useState<Compare>("all");
  const [parts, setParts] = useState<Record<string, string>>({});

  const ageNum = Number(ageText);
  const age = Number.isFinite(ageNum) && ageNum >= 18 && ageNum <= 110 ? Math.floor(ageNum) : null;
  const worth = parseMoney(worthText);
  const key = groupForAge(age ?? 35);
  const g = groups[key];
  const sample = compare === "owner" ? g.ownerSample : compare === "renter" ? g.renterSample : g.sample;
  const thin = sample < MIN_SAMPLE;
  const effective: Compare = thin ? "all" : compare;
  const grid = g[effective];
  const pct = worth == null ? 0 : percentileOf(grid, worth);
  const pctAll = worth == null ? 0 : percentileOf(groups.all.all, worth);
  const next = worth == null ? undefined : MILESTONES.find(([i]) => grid[i] > worth);
  const who =
    effective === "owner" ? "homeowner households" : effective === "renter" ? "renter households" : "US households";
  const peers = effective === "owner" ? "homeowners" : effective === "renter" ? "renters" : "households";

  const partValue = (k: string) => parseMoney(parts[k] ?? "") ?? 0;
  const assets = ASSETS.reduce((s, [k]) => s + partValue(k), 0);
  const debts = DEBTS.reduce((s, [k]) => s + Math.abs(partValue(k)), 0);
  const total = assets - debts;
  const anyPart = Object.values(parts).some((v) => v.trim() !== "");

  return (
    <Frame
      id="nwa-calc"
      eyebrow="FED SURVEY OF CONSUMER FINANCES 2025"
      title="Where does your net worth rank for your age?"
      intro="Enter the age of the household head and your household's net worth: everything you own minus everything you owe. The rank comes from the full 2025 Fed survey distribution for your age group, not from a handful of published cutoffs."
      source={SOURCE}
    >
      <div className="nwa-form">
        <label htmlFor={`${uid}-age`}>
          <span>Your age</span>
          <input
            id={`${uid}-age`}
            type="number"
            inputMode="numeric"
            min={18}
            max={110}
            value={ageText}
            onChange={(e) => setAgeText(e.target.value)}
          />
        </label>
        <label htmlFor={`${uid}-worth`}>
          <span>Household net worth (USD)</span>
          <input
            id={`${uid}-worth`}
            type="text"
            inputMode="decimal"
            autoComplete="off"
            value={worthText}
            onChange={(e) => setWorthText(e.target.value)}
            aria-describedby={`${uid}-hint`}
          />
          <small id={`${uid}-hint`}>Examples: 85,000 · 250k · 1.2m · -12,000</small>
        </label>
      </div>
      <Toggle
        label="Compare with"
        value={compare}
        options={[
          ["all", "Everyone my age"],
          ["owner", "Homeowners my age"],
          ["renter", "Renters my age"],
        ]}
        onChange={setCompare}
      />
      <details className="nwa-sum">
        <summary>Not sure of your number? Add it up</summary>
        <div className="nwa-sum-grid">
          <fieldset>
            <legend>What you own</legend>
            {ASSETS.map(([k, label]) => (
              <label key={k}>
                <span>{label}</span>
                <input
                  type="text"
                  inputMode="decimal"
                  autoComplete="off"
                  value={parts[k] ?? ""}
                  placeholder="0"
                  onChange={(e) => setParts({ ...parts, [k]: e.target.value })}
                />
              </label>
            ))}
          </fieldset>
          <fieldset>
            <legend>What you owe</legend>
            {DEBTS.map(([k, label]) => (
              <label key={k}>
                <span>{label}</span>
                <input
                  type="text"
                  inputMode="decimal"
                  autoComplete="off"
                  value={parts[k] ?? ""}
                  placeholder="0"
                  onChange={(e) => setParts({ ...parts, [k]: e.target.value })}
                />
              </label>
            ))}
          </fieldset>
        </div>
        <p className="nwa-sum-total">
          Assets {usd(assets)} minus debts {usd(debts)} = <b>{signedUsd(total)}</b>
          <button
            type="button"
            className="sp-more"
            disabled={!anyPart}
            onClick={() => setWorthText(String(total))}
          >
            Use this total
          </button>
        </p>
        <p className="sp-note">
          The Fed counts the same things: financial accounts, homes, vehicles, business stakes and other property,
          minus all debts. It does not count Social Security or the value of a traditional pension.
        </p>
      </details>

      <div className="nwa-result" aria-live="polite">
        {age == null ? (
          <p className="nwa-msg">Enter an age between 18 and 110.</p>
        ) : worth == null ? (
          <p className="nwa-msg">Enter your net worth as a number, for example 150,000 or 150k.</p>
        ) : (
          <>
            <p className="nwa-headline">
              <strong>{aheadText(pct)}</strong>
              <span>
                of {who} aged {groupLabel(key)} have less than {signedUsd(worth)}.
                {pct >= 1 && pct < 99 && <> That is roughly the {ordinal(Math.floor(pct))} percentile.</>}
              </span>
            </p>
            <Strip grid={grid} value={worth} pct={pct} />
            <div className="sp-stats">
              <div>
                <strong>{aheadText(pctAll).replace("about ", "")}</strong>
                <span>of all US households, any age, have less</span>
              </div>
              <div>
                <strong>{usd(published[key].median2025)}</strong>
                <span>median for ages {groupLabel(key)} (Fed, 2025)</span>
              </div>
              <div>
                <strong>{usd(published[key].mean2025)}</strong>
                <span>average for ages {groupLabel(key)}, pulled up by the richest</span>
              </div>
            </div>
            <p className="sp-note">
              {next
                ? `To reach ${next[1]} for ${peers} your age (${usd(grid[next[0]])}), you would need about ${usd(grid[next[0]] - worth)} more.`
                : `You are in the top 1% for ${peers} your age; the cutoff in the public survey data is about ${usd(grid[98])}.`}
              {thin &&
                ` Only ${sample} ${compare === "owner" ? "homeowner" : "renter"} households aged ${groupLabel(key)} were surveyed, too few to rank against, so this compares with everyone your age.`}
            </p>
          </>
        )}
      </div>
    </Frame>
  );
}

/* 2: 2022 against 2025, median or average, by age */
function Change() {
  const [measure, setMeasure] = useState<"median" | "mean">("median");
  const rows = AGE_GROUPS.map((g) => {
    const p = published[g];
    const now = measure === "median" ? p.median2025 : p.mean2025;
    const then = measure === "median" ? p.median2022 : p.mean2022;
    const change = Math.round(((now - then) / then) * 100);
    return {
      key: g,
      label: rowLabel(g),
      sub: `2022: ${usd(then)} · ${change > 0 ? "+" : ""}${change}%`,
      value: now,
      ghost: then,
      ghostLabel: `2022: ${usd(then)}`,
      color: "#338ced",
    };
  });
  return (
    <Frame
      id="nwa-change"
      eyebrow="2022 TO 2025 · IN 2025 DOLLARS"
      title="Young households lost ground; the oldest pulled ahead"
      intro="Each bar is the 2025 survey. The pale bar behind it is 2022, adjusted for inflation by the Fed, so the change is real, not just prices."
      source="Source: Federal Reserve, Changes in U.S. Family Finances from 2022 to 2025, Table 2 (thousands of 2025 dollars), October 9, 2026."
    >
      <Toggle
        label="Measure"
        value={measure}
        options={[
          ["median", "Median (typical household)"],
          ["mean", "Average (mean)"],
        ]}
        onChange={setMeasure}
      />
      <Bars rows={rows} />
      <ul className="sp-legend">
        <li>
          <i style={{ background: "#338ced" }} /> 2025 survey
        </li>
        <li>
          <i style={{ background: "rgba(255,255,255,0.3)" }} /> 2022 survey, 2025 dollars
        </li>
      </ul>
    </Frame>
  );
}

/* 3: what it takes to reach the top by age */
const LEVELS: [string, number, string][] = [
  ["p50", 49, "Median"],
  ["p75", 74, "Top 25%"],
  ["p90", 89, "Top 10%"],
  ["p95", 94, "Top 5%"],
  ["p99", 98, "Top 1%"],
];
function Thresholds() {
  const [level, setLevel] = useState("p90");
  const [, idx, name] = LEVELS.find(([k]) => k === level)!;
  const rows = AGE_GROUPS.map((g) => ({
    key: g,
    label: rowLabel(g),
    sub: `${groups[g].sample.toLocaleString("en-US")} households surveyed`,
    value: groups[g].all[idx],
    color: "#d28e05",
  }));
  return (
    <Frame
      id="nwa-top"
      eyebrow="PERCENTILE CUTOFFS BY AGE · 2025"
      title="The net worth it takes to reach the top, by age"
      intro="Pick a level to see the cutoff for each age group. The top 1% rests on the fewest households, so read it as a range rather than a precise line."
      source={SOURCE}
    >
      <Toggle
        label="Level"
        value={level}
        options={LEVELS.map(([k, , n]) => [k, n] as [string, string])}
        onChange={setLevel}
      />
      <Bars rows={rows} />
      <p className="sp-note">
        {name === "Median" ? "The median" : `The ${name.toLowerCase()} cutoff`} across all ages is{" "}
        {usd(groups.all.all[idx])}.
      </p>
    </Frame>
  );
}

export function NetWorthByAgeGraphic({ kind }: { kind: string }) {
  if (kind === "calculator") return <Calculator />;
  if (kind === "change") return <Change />;
  if (kind === "top") return <Thresholds />;
  return null;
}
