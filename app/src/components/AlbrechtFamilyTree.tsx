"use client";

import { useRef, useState } from "react";
import "@/styles/albrecht-family-tree.css";

// /albrecht-family/ places this tree with <div id="vt-albrecht-tree"></div>.
// Every fact here is sourced in growth/articles/2026-12-albrecht/albrecht-family.md
// (Forbes profiles read Dec 3, 2026; manager magazin list of Oct 2026;
// German and English Wikipedia; Irish Times; UnternehmerKompositionen).
type Branch = "root" | "sud" | "nord";
type Person = {
  id: string;
  name: string;
  years: string;
  spouse?: string;
  role: string;
  branch: Branch;
  wealth?: string;
  facts: string[];
};

const people: Person[] = [
  {
    id: "anna",
    name: "Anna & Karl Albrecht Sr.",
    years: "1886–1970 · 1886–1943",
    role: "Ran the family grocery in Essen, opened 1913",
    branch: "root",
    facts: [
      "Anna Albrecht, born Siepmann, ran the family shop in Essen-Schonnebeck, opened in 1913, and stayed in its management until 1960.",
      "Her maiden name lives on in the Siepmann-Stiftung, the foundation that owns Aldi Süd.",
      "Karl Sr. was a trained baker who also worked as a miner. He died in 1943.",
    ],
  },
  {
    id: "karl",
    name: "Karl Albrecht",
    years: "1920–2014",
    spouse: "Maria, née Tenbrink (1923–2013)",
    role: "Co-founder · took Aldi Süd",
    branch: "sud",
    wealth: "Forbes: $25.4B (2011 estimate), No. 10 in the world in 2012",
    facts: [
      "Took over the shop with his brother in 1946 and ran it as Albrecht KG.",
      "In the 1960 split he kept the south of Germany plus the Aldi rights in the UK, Australia and the US.",
      "Chaired Aldi Süd's board from 1994 to 2002. Died July 16, 2014, aged 94.",
    ],
  },
  {
    id: "theo",
    name: "Theo Albrecht",
    years: "1922–2010",
    spouse: "Cäcilie (died 2018, aged 92)",
    role: "Co-founder · took Aldi Nord",
    branch: "nord",
    wealth: "Forbes: $16.7B, No. 31 in the world (2010)",
    facts: [
      "Kept the north of Germany and the rest of Europe, and added Trader Joe's in the US in 1979.",
      "Kidnapped for 17 days in 1971. The 7 million mark ransom was the largest paid in West Germany at the time.",
      "Put his fortune into the Markus-Stiftung. Died July 24, 2010, aged 88.",
    ],
  },
  {
    id: "karljr",
    name: "Karl Albrecht Jr.",
    years: "born 1948",
    spouse: "Gabriele Mertes",
    role: "Heir · Siepmann-Stiftung",
    branch: "sud",
    wealth: "Forbes: $17.8B with family (Dec 3, 2026)",
    facts: [
      "Trained as a lawyer and worked at Aldi Süd, including in the US, before stepping back after a cancer diagnosis.",
      "Has no children, according to Forbes.",
      "Forbes counts him and his sister as one fortune: both profiles show the same $17.8B and rank.",
    ],
  },
  {
    id: "beate",
    name: "Beate Heister",
    years: "born 1951",
    spouse: "Peter Heister (born 1947)",
    role: "Heir · Siepmann-Stiftung board",
    branch: "sud",
    wealth: "Forbes: $17.8B, shared with her brother (Dec 3, 2026)",
    facts: [
      "Karl's younger child. Sits on the board of the Siepmann-Stiftung, the 100% owner of Aldi Süd.",
      "She and Peter Heister have six children.",
      "Forbes says she never worked at Aldi Süd herself. Lives in Neuss.",
    ],
  },
  {
    id: "theojr",
    name: "Theo Albrecht Jr.",
    years: "born 1950",
    spouse: "Katje Albrecht",
    role: "Heir · Lukas-Stiftung",
    branch: "nord",
    wealth: "Forbes: $17B with family (Dec 3, 2026)",
    facts: [
      "The patriarch of Aldi Nord since his father died in 2010. Sits on the family foundation board.",
      "Has one child, according to Forbes.",
      "Spent most of the 2010s in court with his late brother's widow and children.",
    ],
  },
  {
    id: "berthold",
    name: "Berthold Albrecht",
    years: "1954–2012",
    spouse: "Babette, née Schönbohm (born 1959)",
    role: "Heir · Jakobus-Stiftung",
    branch: "nord",
    wealth: "Forbes: $17.8B with Theo Jr. (2012)",
    facts: [
      "Chaired the Markus-Stiftung and co-owned Aldi Nord and Trader Joe's from 2010. Died of cancer in 2012, aged 58.",
      "Shortly before his death he rewrote the Jakobus-Stiftung rules so family members could not hold a majority. Courts upheld the change in 2017 and 2019.",
      "Babette and their five children, including quadruplets born in 1990, inherited his branch.",
    ],
  },
];

const kids: Record<string, { label: string; note: string }[]> = {
  karljr: [{ label: "No children", note: "per Forbes" }],
  beate: [
    { label: "Peter Max Heister", note: "chairs the Aldi Süd advisory board" },
    { label: "Christian Heister", note: "board member" },
    { label: "+4 more", note: "six children in all" },
  ],
  theojr: [{ label: "1 child", note: "per Forbes" }],
  berthold: [
    { label: "Nicolay Albrecht", note: "filed a complaint against his mother and sisters, 2020" },
    { label: "+4 more", note: "incl. quadruplets born 1990" },
  ],
};

const branches = {
  sud: {
    company: "ALDI SÜD",
    split: "South Germany · UK · US · Australia",
    foundations: [
      ["Siepmann-Stiftung", "top holding, owns 100%"],
      ["Oertl-Stiftung", "charitable, heart research"],
      ["Elisen-Stiftung", "charitable, culture"],
    ],
    holding: null as string | null,
    stores: [
      ["Aldi Süd", "about 6,520 stores in 11 countries"],
      ["Aldi US", "nearly 2,800 stores by end of 2026"],
    ],
    forbes: { value: 17.8, label: "$17.8B" },
    mm: { value: 29.8, label: "€29.8B" },
  },
  nord: {
    company: "ALDI NORD",
    split: "North Germany · rest of Europe",
    foundations: [
      ["Markus-Stiftung", "Theo Sr.'s foundation"],
      ["Lukas-Stiftung", "Theo Jr.'s branch"],
      ["Jakobus-Stiftung", "Berthold's branch"],
    ],
    holding: "ALDI Nord Holding Stiftung & Co. KG",
    stores: [
      ["Aldi Nord", "5,526 stores in 8 countries"],
      ["Trader Joe's", "US, owned since 1979"],
    ],
    forbes: { value: 17, label: "$17B" },
    mm: { value: 17.8, label: "€17.8B" },
  },
};

const byId = (id: string) => people.find((p) => p.id === id)!;

export function AlbrechtFamilyTree() {
  const [view, setView] = useState<"all" | "sud" | "nord">("all");
  const [selected, setSelected] = useState("beate");
  const current = byId(selected);
  const detail = useRef<HTMLElement>(null);
  // In narrow columns the detail card sits under the tree: bring it into view.
  const choose = (id: string) => {
    setSelected(id);
    const el = detail.current;
    if (el && el.getBoundingClientRect().top > window.innerHeight)
      requestAnimationFrame(() =>
        el.scrollIntoView({ behavior: "smooth", block: "nearest" }),
      );
  };

  const Card = ({ id, big }: { id: string; big?: boolean }) => {
    const p = byId(id);
    return (
      <button
        type="button"
        className={`alb-card alb-${p.branch}${big ? " alb-big" : ""}${
          selected === id ? " is-on" : ""
        }`}
        onClick={() => choose(id)}
        aria-pressed={selected === id}
      >
        <span className="alb-name">{p.name}</span>
        <span className="alb-years">{p.years}</span>
        {p.spouse && <span className="alb-spouse">∞ {p.spouse}</span>}
        <span className="alb-role">{p.role}</span>
      </button>
    );
  };

  const Column = ({ b }: { b: "sud" | "nord" }) => {
    const info = branches[b];
    const founder = b === "sud" ? "karl" : "theo";
    const heirs = b === "sud" ? ["karljr", "beate"] : ["theojr", "berthold"];
    return (
      <div className={`alb-col alb-col-${b}`} hidden={view !== "all" && view !== b}>
        <span className="alb-tag">{info.company}</span>
        <span className="alb-split">{info.split}</span>
        <Card id={founder} big />
        <div className="alb-fork" aria-hidden="true" />
        <div className="alb-heirs">
          {heirs.map((h) => (
            <div className="alb-heir" key={h}>
              <Card id={h} />
              <div className="alb-kids">
                {kids[h].map((k) => (
                  <span className="alb-kid" key={k.label}>
                    <b>{k.label}</b>
                    <i>{k.note}</i>
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
        <div className="alb-stem" aria-hidden="true" />
        <div className="alb-found">
          <span className="alb-found-title">Owned through foundations</span>
          {info.foundations.map(([n, d]) => (
            <span className="alb-fnd" key={n}>
              <b>{n}</b> <i>{d}</i>
            </span>
          ))}
          {info.holding && <span className="alb-holding">{info.holding}</span>}
        </div>
        <div className="alb-stem" aria-hidden="true" />
        <div className="alb-cos">
          {info.stores.map(([n, d]) => (
            <span className="alb-co" key={n}>
              <b>{n}</b>
              <i>{d}</i>
            </span>
          ))}
        </div>
      </div>
    );
  };

  const maxMm = 29.8;
  return (
    <section className="alb-tree" aria-labelledby="alb-title">
      <header className="alb-head">
        <span className="alb-eyebrow">
          4 GENERATIONS · 2 COMPANIES · 6 FOUNDATIONS · CHECKED DEC 3, 2026
        </span>
        <h2 id="alb-title">The Albrecht family tree</h2>
        <div className="alb-lede">
          Two brothers, one corner shop, and a 1960 split that created two
          separate Aldi empires. Tap anyone in the tree for their story and
          net worth.
        </div>
        <div className="alb-tabs" role="group" aria-label="Show branch">
          {(
            [
              ["all", "Both branches"],
              ["sud", "Aldi Süd"],
              ["nord", "Aldi Nord"],
            ] as const
          ).map(([k, l]) => (
            <button
              key={k}
              type="button"
              className={`alb-tab alb-tab-${k}${view === k ? " is-on" : ""}`}
              onClick={() => {
                setView(k);
                if (k === "sud" && byId(selected).branch === "nord")
                  setSelected("beate");
                if (k === "nord" && byId(selected).branch === "sud")
                  setSelected("theojr");
              }}
              aria-pressed={view === k}
            >
              {l}
            </button>
          ))}
        </div>
      </header>

      <div className="alb-body">
        <div className="alb-canvas">
          <div className="alb-root">
            <Card id="anna" big />
          </div>
          <div className="alb-bigfork" aria-hidden="true">
            <span>1960: the brothers split the company</span>
          </div>
          <div className={`alb-cols alb-view-${view}`}>
            <Column b="sud" />
            <Column b="nord" />
          </div>
        </div>

        <aside
          ref={detail}
          className={`alb-detail alb-${current.branch}`}
          aria-live="polite"
        >
          <span className="alb-detail-kicker">
            {current.branch === "root"
              ? "THE FOUNDERS' PARENTS"
              : current.branch === "sud"
                ? "ALDI SÜD BRANCH"
                : "ALDI NORD BRANCH"}
          </span>
          <span className="alb-detail-name">{current.name}</span>
          <span className="alb-detail-years">
            {current.years}
            {current.spouse ? ` · married to ${current.spouse}` : ""}
          </span>
          {current.wealth && (
            <span className="alb-detail-worth">{current.wealth}</span>
          )}
          <ul>
            {current.facts.map((f) => (
              <li key={f}>{f}</li>
            ))}
          </ul>
        </aside>
      </div>

      <div className="alb-worth">
        <span className="alb-worth-title">What each branch is worth</span>
        <div className="alb-worth-grid">
          {(["sud", "nord"] as const).map((b) => (
            <div className={`alb-wrow alb-${b}`} key={b}>
              <span className="alb-wlabel">{branches[b].company}</span>
              <span className="alb-wbar">
                <i style={{ width: `${(branches[b].mm.value / maxMm) * 100}%` }} />
                <em>{branches[b].mm.label}</em>
              </span>
              <span className="alb-wsrc">manager magazin, Oct 2026</span>
              <span className="alb-wbar alb-wbar-forbes">
                <i
                  style={{ width: `${(branches[b].forbes.value / maxMm) * 100}%` }}
                />
                <em>{branches[b].forbes.label}</em>
              </span>
              <span className="alb-wsrc">Forbes real-time, Dec 3, 2026</span>
            </div>
          ))}
        </div>
        <span className="alb-note">
          Combined: €47.6 billion (manager magazin) or $34.8 billion (Forbes).
          Bars share one scale; euros and dollars are shown as published, not
          converted.
        </span>
      </div>
    </section>
  );
}
