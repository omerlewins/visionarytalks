import { getPayload } from "payload";
import config from "../src/payload.config";
import { readFile } from "node:fs/promises";
import { createHash } from "node:crypto";
import { marked } from "marked";
import YAML from "yaml";
import { youngestBillionairesArticle as yb } from "../src/lib/youngest-billionaires-article";

// Loads a reviewed article batch (the six October 2026 KD-under-10 articles by
// default) into the isolated Preview CMS for owner review, or, with
// --production, into the live CMS after the owner's explicit approval.
// A refresh batch rewrites existing WordPress-era stories in place instead:
// same path, image and publication date; the earlier text stays in the
// story's version history. Dry-run unless --apply.
const production = process.argv.includes("--production");
if (
  !process.argv.includes("--print") &&
  (production
    ? process.env.APP_ENV !== "production" ||
      process.env.VERCEL_ENV !== "production" ||
      process.env.NEON_PROJECT_ID !== "rough-wave-60456912"
    : process.env.APP_ENV !== "preview" ||
      process.env.VERCEL_ENV === "production" ||
      process.env.NEON_PROJECT_ID !== "calm-meadow-38652801")
)
  throw Error(
    "Expected the isolated Preview, or explicitly selected Production",
  );

type Source = {
  title: string;
  url: string;
  publisher: string;
  publishedAt?: string;
  evidence?: string;
};
type Input = {
  title: string;
  path: string;
  kind: "article" | "ownership" | "salary";
  // Re-import a story under the batch that first created it (same job key),
  // so a later batch can update it in place.
  jobBatch?: string;
  category: string;
  dek: string;
  seo: { title: string; description: string };
  legacyHTML: string;
  sourceRecords: Source[];
  shortAnswer?: string;
  // The date the facts were checked; it becomes the visible Updated date.
  checked?: string;
};

// Only full dates are publication dates; "accessed ..." goes in the evidence.
const isoDate = (value?: string) => {
  const match = value?.match(/^\d{4}-\d{2}-\d{2}$|^\d{1,2} [A-Z][a-z]+ \d{4}$/);
  return match
    ? new Date(Date.parse(match[0] + " UTC")).toISOString()
    : undefined;
};
// "Title (Publisher, date)" names its publisher; otherwise use the host.
const publisherOf = (title: string, url: string) => {
  const named = title
    .match(/\(([^()]+)\)\s*$/)?.[1]
    .split(",")[0]
    .trim();
  return named && !/\d/.test(named)
    ? named
    : new URL(url).hostname.replace(/^www\./, "");
};

async function markdownArticle(
  file: string,
  kind: Input["kind"],
  category: string,
): Promise<Input> {
  const raw = await readFile(new URL("../../" + file, import.meta.url), "utf8");
  const [, front, body] = raw.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/)!;
  const meta = YAML.parse(front, { schema: "failsafe" });
  let text = body
    .replace(/^# .*\n+/m, "") // the template renders the title
    .replace(/^[*_]{1,2}By Daniel Mercer[^\n]*\n+/m, "") // and the byline
    .replace(/\n## Sources\n[\s\S]*$/, "\n"); // and the source list
  // An opening paragraph that repeats the short answer would show twice.
  const [opening, ...rest] = text.trim().split(/\n{2,}/);
  if (meta.shortAnswer?.startsWith(opening)) text = rest.join("\n\n") + "\n";
  return {
    title: meta.title,
    path: meta.slug,
    kind,
    category,
    dek: meta.metaDescription,
    seo: {
      title: meta.seoTitle ?? meta.title,
      description: meta.metaDescription,
    },
    legacyHTML: (await marked.parse(text, { gfm: true })).trim(),
    shortAnswer: meta.shortAnswer,
    checked: meta.checked,
    sourceRecords: meta.sources.map(
      (s: { title: string; url: string; date?: unknown }) => {
        const date = s.date == null ? undefined : String(s.date);
        return {
          title: s.title,
          url: s.url,
          publisher: publisherOf(s.title, s.url),
          publishedAt: isoDate(date),
          evidence: date?.startsWith("accessed")
            ? `Accessed ${date.slice(9)}.`
            : undefined,
        };
      },
    ),
  };
}

// The interactive map and ranking are placed by marker elements that
// LegacyContent swaps for the shared components.
function youngestBillionaires(): Input {
  const inline = (text: string) =>
    marked.parseInline(text, { async: false }) as string;
  const html = yb.blocks
    .map((b) => {
      if (b.type === "p") return `<p>${inline(b.text)}</p>`;
      if (b.type === "h2") return `<h2 id="${b.id}">${b.text}</h2>`;
      if (b.type === "h3") return `<h3 id="${b.id}">${b.text}</h3>`;
      if (b.type === "table")
        return `<table><thead><tr>${b.head.map((h) => `<th>${h}</th>`).join("")}</tr></thead><tbody>${b.rows.map((r) => `<tr>${r.map((c) => `<td>${inline(c)}</td>`).join("")}</tr>`).join("")}</tbody></table>`;
      if (b.type === "ol" || b.type === "ul")
        return `<${b.type}>${b.items.map((x) => `<li>${inline(x)}</li>`).join("")}</${b.type}>`;
      return `<div id="yb-${b.type}"></div>`;
    })
    .join("\n");
  return {
    title: yb.title,
    path: yb.path,
    kind: "article",
    category: "Money",
    dek: yb.dek,
    seo: { title: yb.seoTitle, description: yb.description },
    legacyHTML: html,
    sourceRecords: yb.sources.map((s) => ({
      title: s.title,
      url: s.url,
      publisher: s.publisher,
      publishedAt: isoDate(s.publishedAt.replace(/,.*$/, "")),
      evidence: `${s.evidence} Published ${s.publishedAt}.`,
    })),
  };
}

// --only /a/,/b/ limits a run to some of a batch's paths.
const only = process.argv.includes("--only")
  ? process.argv[process.argv.indexOf("--only") + 1].split(",")
  : undefined;
// The eight October 2026 quick-win refreshes, in the order they were briefed.
const refreshPages: [string, Input["kind"], string][] = [
  ["how-much-money-is-there-in-the-world", "article", "Money"],
  ["who-owns-chipotle", "ownership", "Ownership"],
  ["who-owns-liquid-death", "ownership", "Ownership"],
  ["john-ternus-net-worth", "article", "Leaders"],
  ["who-owns-alani-nu", "ownership", "Ownership"],
  ["who-owns-subway", "ownership", "Ownership"],
  ["who-owns-snapple", "ownership", "Ownership"],
  ["who-owns-krispy-kreme", "ownership", "Ownership"],
];
// A batch is one reviewed set of articles; --batch picks it (default kd10).
const batches = {
  "kd10-2026-10": async () => {
    const kd10 = "growth/articles/2026-10-kd10/";
    return [
      youngestBillionaires(),
      await markdownArticle(
        kd10 + "investment-banker-salary.md",
        "salary",
        "Money",
      ),
      await markdownArticle(
        kd10 + "who-owns-aldi.md",
        "ownership",
        "Ownership",
      ),
      await markdownArticle(
        kd10 + "who-owns-temu.md",
        "ownership",
        "Ownership",
      ),
      await markdownArticle(
        kd10 + "palmer-luckey-net-worth.md",
        "article",
        "Leaders",
      ),
      await markdownArticle(
        kd10 + "sundar-pichai-net-worth.md",
        "article",
        "Leaders",
      ),
    ];
  },
  "nuuly-2026-10": async () => [
    await markdownArticle(
      "growth/articles/2026-10-nuuly/who-owns-nuuly.md",
      "ownership",
      "Ownership",
    ),
  ],
  // The next 30-day plan pages: one salary guide and five ownership pages.
  "plan-2026-11": async () => {
    const dir = "growth/articles/2026-11-plan/";
    const pages: [string, Input["kind"], string][] = [
      ["air-traffic-controller-salary", "salary", "Money"],
      ["who-owns-costco", "ownership", "Ownership"],
      ["who-owns-trader-joes", "ownership", "Ownership"],
      ["who-owns-the-lakers", "ownership", "Ownership"],
      ["who-owns-the-dallas-cowboys", "ownership", "Ownership"],
      ["who-owns-the-yankees", "ownership", "Ownership"],
      ["who-owns-chick-fil-a", "ownership", "Ownership"],
      ["jordan-belfort-net-worth", "article", "Leaders"],
      ["who-owns-monster-energy", "ownership", "Ownership"],
      ["who-owns-wingstop", "ownership", "Ownership"],
      ["who-owns-burger-king", "ownership", "Ownership"],
      ["who-owns-jersey-mikes", "ownership", "Ownership"],
      ["who-owns-raising-canes", "ownership", "Ownership"],
      ["sam-altman-net-worth", "article", "Leaders"],
      ["anthropic-valuation", "article", "Money"],
      ["anthropic-stock", "article", "Money"],
      ["cerebras-stock", "article", "Money"],
      ["anduril-stock", "article", "Money"],
      ["databricks-stock", "article", "Money"],
      ["publix-stock", "article", "Money"],
      ["police-officer-salary", "salary", "Money"],
      ["dental-hygienist-salary", "salary", "Money"],
      ["electrician-salary", "salary", "Money"],
      ["firefighter-salary", "salary", "Money"],
      ["pilot-salary", "salary", "Money"],
      ["lineman-salary", "salary", "Money"],
      ["garbage-collector-salary", "salary", "Money"],
      ["who-owns-the-dodgers", "ownership", "Ownership"],
      ["who-owns-the-knicks", "ownership", "Ownership"],
      ["who-owns-whataburger", "ownership", "Ownership"],
      ["who-owns-the-chicago-bears", "ownership", "Ownership"],
      ["who-owns-buc-ees", "ownership", "Ownership"],
      ["who-owns-dollar-general", "ownership", "Ownership"],
      ["who-owns-in-n-out", "ownership", "Ownership"],
      ["who-owns-dave-and-busters", "ownership", "Ownership"],
      ["who-owns-mcgraw-hill", "ownership", "Ownership"],
      ["who-owns-daves-hot-chicken", "ownership", "Ownership"],
      ["who-owns-ms-now", "ownership", "Ownership"],
      ["who-owns-fabletics", "ownership", "Ownership"],
      ["who-owns-alo", "ownership", "Ownership"],
      ["colette-kress-net-worth", "article", "Leaders"],
    ];
    return Promise.all(
      pages.map(([file, kind, category]) =>
        markdownArticle(dir + file + ".md", kind, category),
      ),
    );
  },
  // November 2026 net worth investigations: 20 low-competition leaders.
  "networth-2026-11": async () => {
    const dir = "growth/articles/2026-11-net-worth/";
    const files = [
      "axel-dumas-net-worth",
      "brian-roberts-net-worth",
      "chuck-robbins-net-worth",
      "david-baszucki-net-worth",
      "david-ricks-net-worth",
      "david-velez-net-worth",
      "franz-von-holzhausen-net-worth",
      "greg-abel-net-worth",
      "james-quincey-net-worth",
      "jay-chaudhry-net-worth",
      "jeremy-barnum-net-worth",
      "johny-srouji-net-worth",
      "lars-moravy-net-worth",
      "phebe-novakovic-net-worth",
      "phil-spencer-net-worth",
      "philipp-schindler-net-worth",
      "ron-vachris-net-worth",
      "steve-huffman-net-worth",
      "strauss-zelnick-net-worth",
      "tony-xu-net-worth",
    ];
    return Promise.all(
      files.map((file) =>
        markdownArticle(dir + file + ".md", "article", "Leaders"),
      ),
    );
  },
  // November 2026 net worth batch 2: Iger, Niccol, D'Amaro, Scaringe.
  "networth-2026-11c": async () => {
    const dir = "growth/articles/2026-11-net-worth/";
    const files = [
      "doug-mcmillon-net-worth",
      "john-furner-net-worth",
      "chris-kempczinski-net-worth",
      "tim-sweeney-net-worth",
      "jamie-siminoff-net-worth",
      "mat-ishbia-net-worth",
      "ryan-cohen-net-worth",
      "sanjay-mehrotra-net-worth",
      "brian-moynihan-net-worth",
      "darren-woods-net-worth",
    ];
    return Promise.all(
      files.map((file) =>
        markdownArticle(dir + file + ".md", "article", "Leaders"),
      ),
    );
  },
  "networth-2026-11b": async () => {
    const dir = "growth/articles/2026-11-net-worth/";
    const files = [
      "bob-iger-net-worth",
      "brian-niccol-net-worth",
      "josh-damaro-net-worth",
      "rj-scaringe-net-worth",
    ];
    return Promise.all(
      files.map((file) =>
        markdownArticle(dir + file + ".md", "article", "Leaders"),
      ),
    );
  },
  // November 2026: Middle East PR agency leaders guide.
  // December 2026: Hal Steinbrenner net worth, plus a Steinbrenner family
  // section and link on the Yankees page (kept under its plan-2026-11 key).
  "networth-2026-12": async () => [
    await markdownArticle(
      "growth/articles/2026-12-net-worth/hal-steinbrenner-net-worth.md",
      "article",
      "Leaders",
    ),
    await markdownArticle(
      "growth/articles/2026-11-plan/who-owns-the-yankees.md",
      "ownership",
      "Ownership",
    ),
  ],
  // December 2026: Steinbrenner family tree and net worth. The Yankees
  // explainer (plan-2026-11 key) and Hal Steinbrenner's page
  // (networth-2026-12 key) get links to it and are updated in place; they go
  // first so a key mismatch stops the batch before anything is written.
  "steinbrenner-2026-12": async () => [
    {
      ...(await markdownArticle(
        "growth/articles/2026-11-plan/who-owns-the-yankees.md",
        "ownership",
        "Ownership",
      )),
      jobBatch: "plan-2026-11",
    },
    {
      ...(await markdownArticle(
        "growth/articles/2026-12-net-worth/hal-steinbrenner-net-worth.md",
        "article",
        "Leaders",
      )),
      jobBatch: "networth-2026-12",
    },
    await markdownArticle(
      "growth/articles/2026-12-steinbrenner/steinbrenner-family.md",
      "article",
      "Leaders",
    ),
  ],
  // December 2026: Albrecht family (Aldi) tree and net worth.
  // The Aldi explainer (first imported by kd10-2026-10) gets the corrected
  // Forbes table and a link to the family page; it goes first so a key
  // mismatch stops the batch before anything is written.
  "albrecht-2026-12": async () => [
    {
      ...(await markdownArticle(
        "growth/articles/2026-10-kd10/who-owns-aldi.md",
        "ownership",
        "Ownership",
      )),
      jobBatch: "kd10-2026-10",
    },
    await markdownArticle(
      "growth/articles/2026-12-albrecht/albrecht-family.md",
      "article",
      "Leaders",
    ),
  ],
  // December 2026: striking-distance net worth pages (Google positions 9 to
  // 12) re-checked with December filings and prices, plus the Lakers page,
  // which now links to Bob Iger's. Each page keeps its original job key, so
  // it is updated in place; Iger goes first so a key mismatch stops the
  // batch before anything else is written.
  "networth-2026-12b": async () => {
    const dir = "growth/articles/2026-11-net-worth/";
    const pages: [string, string][] = [
      [dir + "bob-iger-net-worth.md", "networth-2026-11b"],
      ["growth/articles/2026-11-plan/who-owns-the-lakers.md", "plan-2026-11"],
      [dir + "tim-sweeney-net-worth.md", "networth-2026-11c"],
      [dir + "brian-moynihan-net-worth.md", "networth-2026-11c"],
      [dir + "sanjay-mehrotra-net-worth.md", "networth-2026-11c"],
      [dir + "tony-xu-net-worth.md", "networth-2026-11"],
      [dir + "david-velez-net-worth.md", "networth-2026-11"],
    ];
    return Promise.all(
      pages.map(async ([file, jobBatch]) =>
        file.includes("who-owns-")
          ? {
              ...(await markdownArticle(file, "ownership", "Ownership")),
              jobBatch,
            }
          : {
              ...(await markdownArticle(file, "article", "Leaders")),
              jobBatch,
            },
      ),
    );
  },
  // December 2026: internal links to the Steinbrenner and Albrecht family
  // pages from the pages Google shows for "steinbrenner family" and
  // "albrecht family". Each page keeps its original job key.
  "family-links-2026-12": async () => [
    {
      ...(await markdownArticle(
        "growth/articles/2026-11-plan/who-owns-the-yankees.md",
        "ownership",
        "Ownership",
      )),
      jobBatch: "plan-2026-11",
    },
    {
      ...(await markdownArticle(
        "growth/articles/2026-11-plan/who-owns-trader-joes.md",
        "ownership",
        "Ownership",
      )),
      jobBatch: "plan-2026-11",
    },
    {
      ...(await markdownArticle(
        "growth/articles/2026-12-net-worth/hal-steinbrenner-net-worth.md",
        "article",
        "Leaders",
      )),
      jobBatch: "networth-2026-12",
    },
    {
      ...(await markdownArticle(
        "growth/articles/2026-10-kd10/who-owns-aldi.md",
        "ownership",
        "Ownership",
      )),
      jobBatch: "kd10-2026-10",
    },
  ],
  // December 2026: NFL owners hub with interactive stadium map.
  // December 2026 employer pay and career pages.
  "pay-2026-12": async () => {
    const dir = "growth/articles/2026-12-pay/";
    const pages = [
      "costco-salary",
      "chick-fil-a-pay",
      "mcdonalds-pay",
      "in-n-out-pay",
      "starbucks-pay",
      "target-pay",
      "dollar-general-pay",
      "publix-pay",
      "amazon-pay",
      "highest-paying-trade-jobs",
      "best-paying-remote-jobs",
    ];
    return Promise.all(
      pages.map((file) => markdownArticle(dir + file + ".md", "salary", "Money")),
    );
  },
  "mlb-owners-2026-12": async () => [
    await markdownArticle(
      "growth/articles/2026-12-mlb/mlb-owners.md",
      "ownership",
      "Ownership",
    ),
  ],
  // December 2026 rich lists: two new interactive pages, and the youngest
  // billionaires page (kd10 job key) with its expanded self-made section.
  "rich-lists-2026-12": async () => [
    { ...youngestBillionaires(), jobBatch: "kd10-2026-10", checked: "2026-12-11" },
    await markdownArticle(
      "growth/articles/2026-12-rich-lists/richest-person-in-every-state.md",
      "article",
      "Money",
    ),
    await markdownArticle(
      "growth/articles/2026-12-rich-lists/richest-women-in-the-world.md",
      "article",
      "Money",
    ),
  ],
  // December 2026 sports pay series with interactive graphics.
  // December 2026: 2027 military and federal pay raise pages with
  // calculators (<div id="vt-payraise-KIND"></div>).
  "pay-raise-2026-12": async () => {
    const dir = "growth/articles/2026-12-pay-raise/";
    return Promise.all(
      ["military-pay-raise-2027", "federal-pay-raise-2027"]
        .filter((file) => !only || only.includes(`/${file}/`))
        .map((file) => markdownArticle(dir + file + ".md", "salary", "Money")),
    );
  },
  "sports-pay-2026-12": async () => {
    const dir = "growth/articles/2026-12-sports-pay/";
    const pages = [
      "wnba-salaries",
      "nfl-minimum-salary",
      "nfl-practice-squad-salary",
      "nfl-kicker-salary",
      "mlb-minimum-salary",
      "average-mlb-salary",
      "mls-salaries",
    ];
    return Promise.all(
      pages.map((file) => markdownArticle(dir + file + ".md", "salary", "Money")),
    );
  },
  // December 2026: who owns TikTok and Spirit Airlines, richest YouTubers
  // and streamers, with interactive graphics (<div id="vt-rg-KIND"></div>).
  "creators-owners-2026-12": async () => {
    const dir = "growth/articles/2026-12-creators-owners/";
    const pages: [string, Input["kind"], string][] = [
      ["who-owns-tiktok", "ownership", "Ownership"],
      ["who-owns-spirit-airlines", "ownership", "Ownership"],
      ["richest-youtubers", "article", "Money"],
      ["richest-streamers", "article", "Money"],
    ];
    return Promise.all(
      pages
        .filter(([file]) => !only || only.includes(`/${file}/`))
        .map(([file, kind, category]) =>
          markdownArticle(dir + file + ".md", kind, category),
        ),
    );
  },
  // December 2026 NFL pay: referee salary and highest-paid coaches pages,
  // with links added to /nfl-owners/ and /nfl-minimum-salary/, which keep
  // their original job keys and go first so a key mismatch stops the batch
  // before anything is written.
  "nfl-pay-2026-12": async () => [
    {
      ...(await markdownArticle(
        "growth/articles/2026-12-nfl/nfl-owners.md",
        "ownership",
        "Ownership",
      )),
      jobBatch: "nfl-owners-2026-12",
    },
    {
      ...(await markdownArticle(
        "growth/articles/2026-12-sports-pay/nfl-minimum-salary.md",
        "salary",
        "Money",
      )),
      jobBatch: "sports-pay-2026-12",
    },
    await markdownArticle(
      "growth/articles/2026-12-nfl-pay/nfl-referee-salary.md",
      "salary",
      "Money",
    ),
    await markdownArticle(
      "growth/articles/2026-12-nfl-pay/highest-paid-nfl-coaches.md",
      "salary",
      "Money",
    ),
  ],
  "nfl-owners-2026-12": async () => [
    await markdownArticle(
      "growth/articles/2026-12-nfl/nfl-owners.md",
      "ownership",
      "Ownership",
    ),
  ],
  // November 2026 private company valuation and ownership deep dives.
  "private-2026-11": async () => {
    const dir = "growth/articles/2026-11-private/";
    const pages: [string, Input["kind"], string][] = [
      ["who-owns-panda-express", "ownership", "Ownership"],
      ["discord-ipo", "article", "Money"],
      ["who-owns-wawa", "ownership", "Ownership"],
      ["who-owns-skims", "ownership", "Ownership"],
      ["waymo-stock", "article", "Money"],
      ["who-owns-five-guys", "ownership", "Ownership"],
    ];
    return Promise.all(
      pages.map(([file, kind, category]) =>
        markdownArticle(dir + file + ".md", kind, category),
      ),
    );
  },
  "pr-leaders-2026-11": async () => [
    await markdownArticle(
      "growth/articles/2026-11-pr-leaders/middle-east-pr-leaders.md",
      "article",
      "Leaders",
    ),
  ],
  // December 2026: money-in-the-world refresh with interactive graphics.
  "refresh-2026-12": async () => [
    await markdownArticle(
      "growth/articles/2026-12-refresh/how-much-money-is-there-in-the-world.md",
      "article",
      "Money",
    ),
  ],
  // December 2026: five WordPress-era who-owns pages whose owners changed
  // (Versace to Prada; Peet's, Stumptown, Intelligentsia and Keurig after
  // Keurig Dr Pepper bought JDE Peet's).
  "refresh-2026-12-owners": async () => {
    const dir = "growth/articles/2026-12-refresh-owners/";
    return Promise.all(
      [
        "who-owns-versace",
        "who-owns-peets-coffee",
        "who-owns-stumptown",
        "who-owns-intelligentsia",
        "who-owns-keurig",
      ].map((file) =>
        markdownArticle(dir + file + ".md", "ownership", "Ownership"),
      ),
    );
  },
  // December 15 2026: pages that lost clicks in the Dec 15 audit. Chipotle
  // and Krispy Kreme keep their refresh-2026-10 key; the WordPress-era
  // Cursor salary story is rewritten in place. Chipotle goes first so a key
  // mismatch stops the batch before anything is written.
  // December 17 2026: the WordPress-era millionaires-by-state story is
  // rewritten in place (both state measures, answer first).
  // December 17 2026: pages that lost the most clicks after the December
  // 2026 spam update, rewritten in place (answer first, primary records).
  "refresh-2026-12-lost": async () => {
    const dir = "growth/articles/2026-12-refresh-lost/";
    const pages: [string, Input["kind"], string][] = [
      ["how-many-billionaires-by-state", "article", "Money"],
      ["how-much-does-it-cost-to-make-a-dollar-bill", "article", "Money"],
      ["who-owned-oldsmobile", "ownership", "Ownership"],
    ];
    return [
      ...(await Promise.all(
        pages.map(([file, kind, category]) =>
          markdownArticle(dir + file + ".md", kind, category),
        ),
      )),
      // The youngest billionaires page keeps its kd10 job key.
      {
        ...youngestBillionaires(),
        jobBatch: "kd10-2026-10",
        checked: "2026-12-17",
      },
    ];
  },
  // December 17 2026: the WordPress-era net-worth-by-age story is rewritten
  // in place on the Fed's 2025 survey, with the percentile calculator.
  "refresh-2026-12-networth-age": async () => [
    await markdownArticle(
      "growth/articles/2026-12-refresh-networth-age/net-worth-by-age.md",
      "article",
      "Money",
    ),
  ],
  // December 17 2026, batch 2: WordPress-era brand ownership pages that lost
  // clicks after the December 2026 spam update, rewritten in place.
  "refresh-2026-12-lost-b": async () => {
    const dir = "growth/articles/2026-12-refresh-lost/";
    return Promise.all(
      [
        "who-owns-barstool-sports",
        "who-owns-canada-dry",
        "who-owns-panera-bread",
        "who-owns-buffalo-wild-wings",
        "who-owns-arbys",
      ].map((file) =>
        markdownArticle(dir + file + ".md", "ownership", "Ownership"),
      ),
    );
  },
  // December 17 2026, batch 3: more WordPress-era brand ownership pages,
  // rewritten in place from primary records.
  "refresh-2026-12-lost-c": async () => {
    const dir = "growth/articles/2026-12-refresh-lost/";
    return Promise.all(
      [
        "who-owns-caribou-coffee",
        "who-owns-einstein-bros",
        "who-owns-dude-wipes",
        "who-owns-supreme",
      ].map((file) =>
        markdownArticle(dir + file + ".md", "ownership", "Ownership"),
      ),
    );
  },
  "refresh-2026-12-millionaires": async () => [
    await markdownArticle(
      "growth/articles/2026-12-refresh-millionaires/millionaires-by-state.md",
      "article",
      "Money",
    ),
  ],
  "refresh-2026-12-decliners": async () => [
    {
      ...(await markdownArticle(
        "growth/articles/2026-10-refresh/who-owns-chipotle.md",
        "ownership",
        "Ownership",
      )),
      jobBatch: "refresh-2026-10",
    },
    {
      ...(await markdownArticle(
        "growth/articles/2026-10-refresh/who-owns-krispy-kreme.md",
        "ownership",
        "Ownership",
      )),
      jobBatch: "refresh-2026-10",
    },
    await markdownArticle(
      "growth/articles/2026-12-refresh-decliners/cursor-salary.md",
      "salary",
      "Money",
    ),
  ],
  "refresh-2026-10": async () => {
    const dir = "growth/articles/2026-10-refresh/";
    return Promise.all(
      refreshPages
        .filter(([file]) => !only || only.includes(`/${file}/`))
        .map(([file, kind, category]) =>
          markdownArticle(dir + file + ".md", kind, category),
        ),
    );
  },
} satisfies Record<string, () => Promise<Input[]>>;
const batchArg = process.argv[process.argv.indexOf("--batch") + 1];
const batch = (
  process.argv.includes("--batch") ? batchArg : "kd10-2026-10"
) as keyof typeof batches;
if (!(batch in batches)) throw Error(`Unknown batch ${batch}`);
const refresh = batch.startsWith("refresh-");
const inputs = (await batches[batch]()).filter(
  (input) => !only || only.includes(input.path),
);
// Earlier unpublished Aldi and Costco research drafts already hold these
// paths in Preview. Their content stays in the version history when they are
// replaced. Production never replaces an existing story.
const replaceable = new Set(
  production ? [] : ["/who-owns-aldi/", "/who-owns-costco/"],
);

if (process.argv.includes("--print")) {
  console.log(JSON.stringify(inputs, null, 2));
  process.exit(0);
}
const apply = process.argv.includes("--apply");
const payload = await getPayload({ config });
try {
  const user = (
    await payload.find({
      collection: "users",
      where: { role: { equals: "admin" } },
      limit: 1,
    })
  ).docs[0];
  const author = (
    await payload.find({
      collection: "authors",
      where: { name: { equals: "Daniel Mercer" } },
      limit: 1,
    })
  ).docs[0];
  if (!user || !author)
    throw Error("Existing owner and Daniel Mercer author must be present");
  for (const input of inputs) {
    const { sourceRecords, shortAnswer, checked, jobBatch, ...article } =
      input;
    // A page first imported by an earlier batch keeps that batch's key, so
    // a later batch can update it instead of being refused as another story.
    const keyBatch =
      jobBatch ??
      (batch === "networth-2026-12" && article.path === "/who-owns-the-yankees/"
        ? "plan-2026-11"
        : batch);
    const jobKey = `preview-import:${keyBatch}:` + article.path;
    const checksum = createHash("sha256")
      .update(JSON.stringify(input))
      .digest("hex");
    const existing = (
      await payload.find({
        collection: "stories",
        where: { path: { equals: article.path } },
        depth: 0,
        limit: 1,
        draft: true,
      })
    ).docs[0];
    const ours = existing?.sourceJobKey === jobKey;
    if (refresh && !existing)
      throw Error(`${article.path} has no story to refresh`);
    // A refresh only rewrites the WordPress-era story at its own path.
    if (refresh && !ours && !existing.legacyKey)
      throw Error(
        `${article.path} is not a WordPress-era story; review it first`,
      );
    if (!refresh && existing && !ours && !replaceable.has(article.path))
      throw Error(`${article.path} is held by another story; review it first`);
    const action = !existing
      ? "create"
      : ours && existing.importChecksum === checksum
        ? "unchanged"
        : "update";
    console.log(
      JSON.stringify({
        mode: apply ? "apply" : "dry-run",
        path: article.path,
        action,
        replacesId: existing && !ours ? existing.id : undefined,
        sources: sourceRecords.length,
        htmlLength: article.legacyHTML.length,
      }),
    );
    if (!apply || action === "unchanged") continue;
    const now = new Date().toISOString();
    const sourceIds: number[] = [];
    for (const record of sourceRecords) {
      const stored = (
        await payload.find({
          collection: "sources",
          // Reuse approved sources only; unreviewed drafts stay as they are.
          where: {
            url: { equals: record.url },
            _status: { equals: "published" },
          },
          depth: 0,
          limit: 1,
        })
      ).docs[0];
      const source =
        stored ??
        (await payload.create({
          collection: "sources",
          user,
          overrideAccess: false,
          data: { ...record, reviewedAt: now, _status: "published" },
        }));
      if (!sourceIds.includes(source.id)) sourceIds.push(source.id);
    }
    if (refresh) {
      // Keep the story's kind, category, image and first publication date;
      // only the reporting changes. The Updated date is the date checked.
      const { kind: _kind, category: _category, ...text } = article;
      const result = await payload.update({
        collection: "stories",
        id: existing.id,
        user,
        overrideAccess: false,
        data: {
          ...text,
          shortAnswer: shortAnswer ?? null,
          author: author.id,
          sources: sourceIds,
          _status: "published" as const,
          modifiedAt: checked
            ? new Date(checked + "T12:00:00Z").toISOString()
            : now,
          importChecksum: checksum,
          sourceJobKey: jobKey,
        },
      });
      console.log(JSON.stringify({ stored: result.id, path: result.path }));
      continue;
    }
    const data = {
      ...article,
      shortAnswer: shortAnswer ?? null,
      author: author.id,
      sources: sourceIds,
      excludeFromHomepage: false,
      _status: "published" as const,
      publishedAt: existing?.publishedAt ?? now,
      modifiedAt: now,
      importChecksum: checksum,
      sourceJobKey: jobKey,
      // Clear the replaced draft's structured fields so they do not render.
      facts: [],
      timeline: [],
      relations: [],
      sections: [],
      publishedResearch: null,
    };
    const result = existing
      ? await payload.update({
          collection: "stories",
          id: existing.id,
          user,
          overrideAccess: false,
          data,
        })
      : await payload.create({
          collection: "stories",
          user,
          overrideAccess: false,
          data,
        });
    console.log(JSON.stringify({ stored: result.id, path: result.path }));
  }
} finally {
  await payload.destroy();
}
process.exit(0);
