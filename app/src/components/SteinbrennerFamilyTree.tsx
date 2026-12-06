"use client";

import { useRef, useState } from "react";
import "@/styles/steinbrenner-family-tree.css";

// /steinbrenner-family/ places this tree with <div id="vt-steinbrenner-tree"></div>.
// Every fact here is sourced in
// growth/articles/2026-12-steinbrenner/steinbrenner-family.md (Wikipedia
// articles on the family and its members, read Dec 5, 2026; Forbes, Dec 3,
// 2026; NJ.com, New York Post and Sportico on the 2026 Apollo deal).
type Gen = "roots" | "first" | "second";
type Person = {
  id: string;
  name: string;
  years: string;
  spouse?: string;
  role: string;
  gen: Gen;
  wealth?: string;
  facts: string[];
};

const people: Person[] = [
  {
    id: "sophia",
    name: "Sophia Minch Steinbrenner",
    years: "1854–1933",
    spouse: "Henry Steinbrenner (1849–1929)",
    role: "Ran the Kinsman Transit fleet",
    gen: "roots",
    facts: [
      "George's great-grandmother. Took over the family's Great Lakes shipping fleet, Kinsman Transit, in 1905, with her husband Henry as general manager.",
      "Went to the company's offices in Cleveland's Rockefeller Building every day until shortly before her death.",
    ],
  },
  {
    id: "henry",
    name: "Henry George Steinbrenner II",
    years: "died 1983",
    spouse: "Rita, née Haley",
    role: "Shipping executive · George's father",
    gen: "roots",
    facts: [
      "An MIT-trained naval architect and world-class hurdler who ran the family shipping firm hauling ore and grain.",
      "His wife Rita was an Irish immigrant who changed her name from O'Haley to Haley.",
    ],
  },
  {
    id: "george",
    name: "George M. Steinbrenner III",
    years: "1930–2010",
    spouse: "Joan, née Zieg (1935–2018)",
    role: "Bought the Yankees in 1973 · \"the Boss\"",
    gen: "first",
    wealth: "Paid $10M for the Yankees in 1973 ($168,000 of his own money)",
    facts: [
      "Chairman of American Ship Building from 1967. Led the 12-member group that bought the Yankees from CBS on January 3, 1973.",
      "Banned from running the team in 1990 over payments to a gambler; reinstated in 1993.",
      "Died July 13, 2010. Left about one-fourth of his estate to each of his four children, per Forbes.",
    ],
  },
  {
    id: "hank",
    name: "Hank Steinbrenner",
    years: "1957–2020",
    role: "Co-chairman · general partner",
    gen: "second",
    wealth: "Branch stake: about $1.5B–$1.8B (our math), now held by his heirs",
    facts: [
      "The oldest child. Worked for the Yankees in the 1980s, then ran the family's Kinsman Stable in Ocala, Florida.",
      "Became co-chairman with Hal when their father stepped back in 2007 and 2008. Known, like George, for blunt quotes.",
      "Died April 14, 2020, at 63. He had four children.",
    ],
  },
  {
    id: "jennifer",
    name: "Jennifer Steinbrenner Swindal",
    years: "",
    spouse: "Steve Swindal (divorced 2007)",
    role: "General partner · vice chairperson",
    gen: "second",
    wealth: "Branch stake: about $1.5B–$1.8B (our math)",
    facts: [
      "A Morehead Scholar at the University of North Carolina who worked in Yankees public affairs in 1984 and 1985.",
      "Her husband Steve Swindal was named George's successor in 2005. After their 2007 divorce the family bought out his stake.",
      "Has said the family hopes to own the Yankees for \"eternity.\"",
    ],
  },
  {
    id: "jessica",
    name: "Jessica Steinbrenner",
    years: "",
    spouse: "Joe Molloy (m. 1987, divorced)",
    role: "General partner · runs Kinsman Farm",
    gen: "second",
    wealth: "Branch stake: about $1.5B–$1.8B (our math)",
    facts: [
      "Runs Kinsman Farm, the family's thoroughbred farm in Ocala, Florida, and has written children's books.",
      "Her second husband, Joe Molloy, ran the Yankees while George was banned and signed off on drafting Derek Jeter in 1992.",
      "Her third husband, Felix Lopez, was a Yankees vice president. Both marriages ended in divorce.",
    ],
  },
  {
    id: "hal",
    name: "Hal Steinbrenner",
    years: "born 1969",
    spouse: "Cristina DiTullio (m. 2009)",
    role: "Managing general partner · YGE chairman",
    gen: "second",
    wealth: "Forbes: $1.7B (Dec 3, 2026)",
    facts: [
      "The youngest child. Chairman of Yankee Global Enterprises since 2007; MLB approved him as the Yankees' control person on November 20, 2008.",
      "Also chairman and CEO of Steinbrenner Hotel Properties.",
      "Agreed the $2.6 billion Apollo deal in 2026 and says it is \"not a precursor to fully selling the team.\"",
    ],
  },
];

const kids: Record<string, { label: string; note: string }[]> = {
  hank: [
    { label: "George Michael IV", note: "founded Steinbrenner Racing, 2017" },
    { label: "Julia", note: "runs Steinbrenner Racing since 2022" },
    { label: "+2 more", note: "four children in all" },
  ],
  jennifer: [
    { label: "Stephen Swindal Jr.", note: "Yankees baseball operations" },
    { label: "Haley Swindal", note: "Broadway; Yankees community ambassador" },
  ],
  jessica: [{ label: "Robert Molloy", note: "Yankees operations; film producer" }],
  hal: [{ label: "Katherine", note: "born 1997, his only child" }],
};

const branches = ["hank", "jennifer", "jessica", "hal"] as const;

const byId = (id: string) => people.find((p) => p.id === id)!;

export function SteinbrennerFamilyTree() {
  const [selected, setSelected] = useState("hal");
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
        className={`stb-card stb-g-${p.gen}${big ? " stb-big" : ""}${
          selected === id ? " is-on" : ""
        }`}
        onClick={() => choose(id)}
        aria-pressed={selected === id}
      >
        <span className="stb-name">{p.name}</span>
        {p.years && <span className="stb-years">{p.years}</span>}
        {p.spouse && <span className="stb-spouse">∞ {p.spouse}</span>}
        <span className="stb-role">{p.role}</span>
      </button>
    );
  };

  return (
    <section className="stb-tree" aria-labelledby="stb-title">
      <header className="stb-head">
        <span className="stb-eyebrow">
          5 GENERATIONS · 4 BRANCHES · 14 GRANDCHILDREN · CHECKED DEC 5, 2026
        </span>
        <h2 id="stb-title">The Steinbrenner family tree</h2>
        <div className="stb-lede">
          From a Great Lakes shipping fleet to the most valuable team in
          baseball. Tap anyone in the tree for their story and what their
          branch is worth.
        </div>
      </header>

      <div className="stb-body">
        <div className="stb-canvas">
          <div className="stb-roots">
            <span className="stb-band">Before the Yankees: Great Lakes shipping</span>
            <div className="stb-roots-row">
              <Card id="sophia" />
              <span className="stb-arrow" aria-hidden="true">
                …
              </span>
              <Card id="henry" />
            </div>
          </div>
          <div className="stb-stem" aria-hidden="true" />
          <div className="stb-founder">
            <Card id="george" big />
            <span className="stb-buy">1973: buys the Yankees from CBS for $10 million</span>
          </div>
          <div className="stb-fork" aria-hidden="true">
            <span>2010: about one-fourth each to four children</span>
          </div>
          <div className="stb-cols">
            {branches.map((b) => (
              <div className="stb-col" key={b}>
                <Card id={b} />
                <div className="stb-kids">
                  {kids[b].map((k) => (
                    <span className="stb-kid" key={k.label}>
                      <b>{k.label}</b>
                      <i>{k.note}</i>
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
          <span className="stb-gc">
            Third generation: 14 grandchildren in all. Only those named in
            public are shown.
          </span>
        </div>

        <aside ref={detail} className={`stb-detail stb-g-${current.gen}`} aria-live="polite">
          <span className="stb-detail-kicker">
            {current.gen === "roots"
              ? "BEFORE THE YANKEES"
              : current.gen === "first"
                ? "FIRST GENERATION"
                : "SECOND GENERATION · ONE OF FOUR BRANCHES"}
          </span>
          <span className="stb-detail-name">{current.name}</span>
          <span className="stb-detail-years">
            {[current.years, current.spouse ? `married to ${current.spouse}` : ""]
              .filter(Boolean)
              .join(" · ")}
          </span>
          {current.wealth && (
            <span className="stb-detail-worth">{current.wealth}</span>
          )}
          <ul>
            {current.facts.map((f) => (
              <li key={f}>{f}</li>
            ))}
          </ul>
        </aside>
      </div>

      <div className="stb-own">
        <span className="stb-own-title">Who owns Yankee Global Enterprises</span>
        <div className="stb-stack" role="img" aria-label="Steinbrenner family about 60 percent, Apollo 8 percent, other partners about 32 percent">
          <i className="stb-s-fam" style={{ width: "60%" }}>
            <b>Steinbrenner family</b> a bit more than 60%
          </i>
          <i className="stb-s-apo" style={{ width: "8%" }}>
            <b>Apollo</b> 8%
          </i>
          <i className="stb-s-oth" style={{ width: "32%" }}>
            <b>Other partners</b> about 32%
          </i>
        </div>
        <span className="stb-note">
          After the 2026 Apollo deal (New York Post, Sept. 21, 2026). Apollo can
          convert preferred stock into another 8% within four years. The other
          partners' share is the remainder, by our math.
        </span>
        <div className="stb-worth">
          <div className="stb-wrow">
            <span className="stb-wlabel">YGE, whole company</span>
            <span className="stb-wbar">
              <i style={{ left: `${(10 / 12) * 100}%`, width: `${(2 / 12) * 100}%` }} />
              <s style={{ width: `${(10 / 12) * 100}%` }} />
              <em>$10B–$12B</em>
            </span>
            <span className="stb-wsrc">Apollo deal values, Sept. 2026</span>
          </div>
          <div className="stb-wrow">
            <span className="stb-wlabel">Family stake</span>
            <span className="stb-wbar">
              <i style={{ left: `${(6 / 12) * 100}%`, width: `${(1.2 / 12) * 100}%` }} />
              <s style={{ width: `${(6 / 12) * 100}%` }} />
              <em>$6B–$7.2B</em>
            </span>
            <span className="stb-wsrc">60% of YGE, our math</span>
          </div>
          <div className="stb-wrow">
            <span className="stb-wlabel">Each branch</span>
            <span className="stb-wbar">
              <i style={{ left: `${(1.5 / 12) * 100}%`, width: `${(0.3 / 12) * 100}%` }} />
              <s style={{ width: `${(1.5 / 12) * 100}%` }} />
              <em>$1.5B–$1.8B</em>
            </span>
            <span className="stb-wsrc">One-fourth, our math · Forbes: Hal $1.7B</span>
          </div>
          <div className="stb-wrow stb-wrow-old">
            <span className="stb-wlabel">Family in 2015</span>
            <span className="stb-wbar">
              <s style={{ width: `${(3.8 / 12) * 100}%` }} />
              <em>$3.8B</em>
            </span>
            <span className="stb-wsrc">Forbes, last published family figure</span>
          </div>
        </div>
        <span className="stb-note">
          Bars share one scale. The faded end of each bar shows the range.
        </span>
      </div>
    </section>
  );
}
