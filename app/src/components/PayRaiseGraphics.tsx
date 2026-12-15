"use client";

import { useState } from "react";
import data from "@/data/pay-raise-2027.json";
import { Bars, Frame, Toggle, usd } from "./SportsPayGraphics";
import "@/styles/sports-pay-graphics.css";
import "@/styles/pay-raise-graphics.css";

// Interactive graphics for the 2027 military and federal pay raise pages
// (/military-pay-raise-2027/, /federal-pay-raise-2027/). Article HTML places
// each with <div id="vt-payraise-KIND"></div>; the marker pattern lives in
// LegacyContent. Every figure is in pay-raise-2027.json: DFAS 2026 basic pay
// tables, OPM 2026 GS and locality tables, and the President's August 26,
// 2026 alternative pay plan (House Document 119-189).

const MIL = "#338ced";
const CIV = "#d28e05";
const ACCENT = "#f2b544";

type Scenario = "plan" | "ndaa" | "senate";
const scenarioLabel: Record<Scenario, string> = {
  plan: "President's plan",
  ndaa: "Compromise NDAA cap",
  senate: "Senate committee bill",
};
const seniorOfficers = ["O-4", "O-5", "O-6", "O-7", "O-8", "O-9", "O-10"];
const juniorEnlisted = ["E-1", "E-2", "E-3", "E-4", "E-5"];
const generalOfficers = ["O-7", "O-8", "O-9", "O-10"];

function raisePct(grade: string, s: Scenario) {
  if (s === "senate") return 3.6;
  if (seniorOfficers.includes(grade)) return 5;
  if (s === "plan" && juniorEnlisted.includes(grade)) return 7;
  return 6;
}
const m = data.military;
const cents = (n: number) =>
  `$${n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
// DFAS tables are in dimes; caps assume the Executive Schedule stays at its
// 2026 rates, which follows from a zero General Schedule base adjustment.
function pay2027(grade: string, rate: number, s: Scenario) {
  const raw = Math.round(rate * (1 + raisePct(grade, s) / 100) * 10) / 10;
  const cap = generalOfficers.includes(grade) ? m.capO7 : m.capO6;
  return Math.min(raw, cap);
}
function rateFor(grade: string, col: number): number | null {
  const table = (grade.startsWith("E") ? m.enlisted : m.officer) as Record<
    string,
    (number | null)[]
  >;
  return table[grade]?.[col] ?? null;
}

/* Military 1: the raise by grade under each version */
function MilitaryTiers() {
  const [s, setS] = useState<Scenario>("plan");
  const bands: [string, string, string][] = [
    ["E-1", "E-1 to E-5", "junior enlisted"],
    ["E-6", "E-6 to E-9, W-1 to W-5", "NCOs and warrant officers"],
    ["O-1", "O-1 to O-3", "junior officers"],
    ["O-4", "O-4 to O-10", "field grade and general officers"],
  ];
  return (
    <Frame
      id="mil-tiers"
      eyebrow="JANUARY 1, 2027"
      title="The 2027 raise by rank, under each version on the table"
      intro="Switch between the President's alternative pay plan (the House passed the same tiers in July), the cap written into the December 8 compromise NDAA, and the Senate committee's flat raise."
      source="Sources: President's alternative pay plan, August 26, 2026 (House Document 119-189); H.R. 11244 as introduced December 8, 2026, section 601; MOAA on S. 4784 (Senate Armed Services Committee, 3.6%)."
    >
      <Toggle
        label="Version"
        value={s}
        options={(Object.keys(scenarioLabel) as Scenario[]).map((k) => [k, scenarioLabel[k]])}
        onChange={setS}
      />
      <Bars
        max={7}
        rows={bands.map(([g, label, sub]) => ({
          key: label,
          label,
          sub,
          value: raisePct(g, s),
          display: `${raisePct(g, s).toFixed(1)}%`,
          color: g === "E-1" ? ACCENT : MIL,
          ghost: raisePct(g, "plan"),
          ghostLabel: "President's plan",
        }))}
      />
      <p className="sp-note">
        {s === "plan" &&
          "The President's plan gives the biggest raise, 7%, to E-1 through E-5. It is the default if Congress passes nothing."}
        {s === "ndaa" &&
          "Section 601 of the compromise bill caps every grade below O-4 at 6%, so E-1 to E-5 would lose a point (the light bar shows the plan). It also requires the same raise for the same grade in all uniformed services."}
        {s === "senate" &&
          "The Senate Armed Services Committee bill funds 3.6%, the private sector wage growth figure (ECI) the law uses as the default. It never reached a Senate floor vote."}
      </p>
    </Frame>
  );
}

/* Military 2: 2027 basic pay calculator */
function MilitaryCalculator() {
  const grades = [
    ...Object.keys(m.enlisted).reverse(),
    ...Object.keys(m.officer).reverse(),
  ];
  const [grade, setGrade] = useState("E-4");
  const [col, setCol] = useState(2);
  const [s, setS] = useState<Scenario>("plan");
  let rate = rateFor(grade, col);
  let usedCol = col;
  // E-8, E-9, O-9 and O-10 have no rate at low service: use the first one.
  if (rate == null) {
    usedCol = m.columns.findIndex((_, i) => rateFor(grade, i) != null);
    rate = rateFor(grade, usedCol)!;
  }
  const next = pay2027(grade, rate, s);
  const pct = raisePct(grade, s);
  const capped = next < Math.round(rate * (1 + pct / 100) * 10) / 10;
  return (
    <Frame
      id="mil-calc"
      eyebrow="CALCULATOR"
      title="Your 2027 basic pay"
      intro="Pick your pay grade and years of service. The 2026 rate is the official DFAS table; the 2027 rate is my calculation from the raise in the version you choose."
      source="Sources: DFAS basic pay tables effective January 1, 2026; President's alternative pay plan (House Document 119-189); H.R. 11244 section 601. 2027 figures are estimates rounded to 10 cents until DFAS publishes the 2027 tables. Basic pay only: BAH, BAS and special pays are separate."
    >
      <div className="pr-controls">
        <label className="sp-select">
          <span>Grade</span>
          <select value={grade} onChange={(e) => setGrade(e.target.value)}>
            {grades.map((g) => (
              <option key={g} value={g}>
                {g}
              </option>
            ))}
          </select>
        </label>
        <label className="sp-select">
          <span>Years of service</span>
          <select value={col} onChange={(e) => setCol(+e.target.value)}>
            {m.columns.map((c, i) => (
              <option key={c} value={i}>
                {c}
              </option>
            ))}
          </select>
        </label>
      </div>
      <Toggle
        label="Version"
        value={s}
        options={(Object.keys(scenarioLabel) as Scenario[]).map((k) => [k, scenarioLabel[k]])}
        onChange={setS}
      />
      <div className="sp-stats">
        <div>
          <strong>{cents(next)}</strong>
          <span>2027 monthly basic pay ({pct.toFixed(1)}%)</span>
        </div>
        <div>
          <strong>+{usd((next - rate) * 12)}</strong>
          <span>more a year than in 2026</span>
        </div>
        <div>
          <strong>{cents(rate)}</strong>
          <span>2026 monthly ({m.columns[usedCol]} years)</span>
        </div>
      </div>
      <p className="sp-note">
        {usedCol !== col &&
          `${grade} has no rate at that length of service, so this uses the first rate in its column (${m.columns[usedCol]} years). `}
        {capped
          ? `This rate hits the legal ceiling for ${generalOfficers.includes(grade) ? "O-7 and above" : "O-6 and below"} (${cents(generalOfficers.includes(grade) ? m.capO7 : m.capO6)} a month in 2026), so most or all of the raise is lost.`
          : `Twelve months at the new rate pay ${usd(next * 12)} in basic pay, before taxes and allowances.`}
      </p>
    </Frame>
  );
}

/* Shared: military vs civilian raises since 2010 */
function RaiseHistory({ highlight }: { highlight: "mil" | "civ" }) {
  const rows = [
    ...m.history.map(([y, mil, civ]) => ({ y, mil, civ, future: false })),
    { y: 2027, mil: 6, civ: 0, future: true },
  ];
  const max = 7;
  const [pick, setPick] = useState(rows.length - 1);
  const r = rows[pick];
  return (
    <Frame
      id="raise-history"
      eyebrow="SINCE 2010"
      title="Military vs federal civilian pay raises, 2010 to 2027"
      intro="Each pair shows the January raise for service members and the average raise for General Schedule employees. Hover or tap a year."
      source="Sources: OPM salary tables and pay executive orders; DFAS and DoD basic pay tables; President's alternative pay plan for 2027 (House Document 119-189). 2027 military shows 6%, the raise for E-6 to O-3 in every version but the Senate's (E-1 to E-5 get 7% under the plan, O-4 and up 5%)."
    >
      <div className="pr-cols" role="img" aria-label="Military and civilian raises by year, 2010 to 2027">
        {rows.map((row, i) => (
          <button
            type="button"
            key={row.y}
            className={`pr-col${i === pick ? " is-picked" : ""}${row.future ? " is-future" : ""}`}
            onMouseEnter={() => setPick(i)}
            onFocus={() => setPick(i)}
            onClick={() => setPick(i)}
            aria-label={`${row.y}: military ${row.mil}%, civilian ${row.civ}%`}
          >
            <span className="pr-col-bars">
              <i style={{ height: `${(row.mil / max) * 100}%`, background: MIL, opacity: highlight === "mil" ? 1 : 0.55 }} />
              <i style={{ height: `${Math.max(row.civ, 0.08) / max * 100}%`, background: CIV, opacity: highlight === "civ" ? 1 : 0.55 }} />
            </span>
            <span className="pr-col-year">{String(row.y).slice(2)}</span>
          </button>
        ))}
      </div>
      <div className="sp-tip" aria-live="polite">
        <b>{r.y}{r.future ? " (set for Jan. 1)" : ""}</b>
        <span><i style={{ background: MIL }} /> Military: {r.mil.toFixed(1)}%{r.future ? " (5% to 7% by grade)" : ""}</span>
        <span><i style={{ background: CIV }} /> Federal civilian: {r.civ === 0 ? "freeze (0%)" : `${r.civ.toFixed(1)}%`}</span>
      </div>
      <ul className="sp-legend">
        <li><i style={{ background: MIL }} /> Military basic pay</li>
        <li><i style={{ background: CIV }} /> General Schedule average</li>
      </ul>
    </Frame>
  );
}

/* Federal 1: GS salary calculator for 2027 */
const g = data.gs;
function gsSalary(grade: number, step: number, locality: number) {
  return Math.min(Math.round(g.base[grade - 1][step - 1] * (1 + locality / 100)), g.cap);
}
function GsCalculator() {
  const [grade, setGrade] = useState(12);
  const [step, setStep] = useState(1);
  const [loc, setLoc] = useState("DCB");
  const area = g.localities.find(([c]) => c === loc)!;
  const pay = gsSalary(grade, step, area[2] as number);
  const hourly = Math.round((pay / 2087) * 100) / 100;
  return (
    <Frame
      id="gs-calc"
      eyebrow="CALCULATOR"
      title="Your 2027 GS salary"
      intro="Pick grade, step and locality. Under the freeze, the 2027 figure is the same as 2026."
      source="Sources: OPM 2026 General Schedule base table (1% increase) and 2026 locality rates; President's alternative pay plan for 2027 (House Document 119-189). Hourly rate uses OPM's 2,087-hour divisor. Locality pay is capped at $197,200 (Executive Schedule level IV)."
    >
      <div className="pr-controls">
        <label className="sp-select">
          <span>Grade</span>
          <select value={grade} onChange={(e) => setGrade(+e.target.value)}>
            {g.base.map((_, i) => (
              <option key={i} value={i + 1}>
                GS-{i + 1}
              </option>
            ))}
          </select>
        </label>
        <label className="sp-select">
          <span>Step</span>
          <select value={step} onChange={(e) => setStep(+e.target.value)}>
            {Array.from({ length: 10 }, (_, i) => (
              <option key={i} value={i + 1}>
                {i + 1}
              </option>
            ))}
          </select>
        </label>
        <label className="sp-select">
          <span>Locality</span>
          <select value={loc} onChange={(e) => setLoc(e.target.value)}>
            {g.localities.map(([c, name, p]) => (
              <option key={c as string} value={c as string}>
                {name} ({p}%)
              </option>
            ))}
          </select>
        </label>
      </div>
      <div className="sp-stats">
        <div>
          <strong>{usd(pay)}</strong>
          <span>2027 salary (frozen at 2026)</span>
        </div>
        <div>
          <strong>{usd(hourly * 80)}</strong>
          <span>gross per biweekly paycheck</span>
        </div>
        <div>
          <strong>+{usd(Math.min(pay * 0.038, Math.max(0, g.cap - pay)))}</strong>
          <span>what a 3.8% raise would have added</span>
        </div>
      </div>
      <p className="sp-note">
        GS-{grade} step {step} base pay is {usd(g.base[grade - 1][step - 1])}; {area[1]} locality adds {area[2]}%.
        {pay === g.cap ? " This salary is at the $197,200 cap, so no raise could reach it anyway." : ""}
      </p>
    </Frame>
  );
}

/* Federal 2: the same grade across locality areas */
function GsLocalities() {
  const [grade, setGrade] = useState("12");
  const rows = [...g.localities]
    .map(([c, name, p]) => ({ c: c as string, name: name as string, p: p as number }))
    .sort((a, b) => b.p - a.p);
  return (
    <Frame
      id="gs-localities"
      eyebrow="LOCALITY PAY"
      title={`GS-${grade} step 1 in 2026 and 2027, by city`}
      intro="Locality pay, not the grade, decides most of the gap between cities. Both parts are frozen for 2027."
      source="Source: OPM 2026 General Schedule and locality pay tables (13 of the 58 locality areas shown)."
    >
      <Toggle
        label="Grade"
        value={grade}
        options={["7", "9", "11", "12", "13", "14", "15"].map((v) => [v, `GS-${v}`])}
        onChange={setGrade}
      />
      <Bars
        max={gsSalary(+grade, 1, 46.34) * 1.02}
        rows={rows.map((r) => ({
          key: r.c,
          label: r.name,
          sub: `+${r.p.toFixed(2)}% locality`,
          value: gsSalary(+grade, 1, r.p),
          color: r.c === "RUS" ? ACCENT : CIV,
        }))}
      />
    </Frame>
  );
}

export function PayRaiseGraphic({ kind }: { kind: string }) {
  switch (kind) {
    case "mil-tiers":
      return <MilitaryTiers />;
    case "mil-calc":
      return <MilitaryCalculator />;
    case "history-mil":
      return <RaiseHistory highlight="mil" />;
    case "history-civ":
      return <RaiseHistory highlight="civ" />;
    case "gs-calc":
      return <GsCalculator />;
    case "gs-localities":
      return <GsLocalities />;
    default:
      return null;
  }
}
