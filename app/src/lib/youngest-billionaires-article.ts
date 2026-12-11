// Draft copy for /youngest-billionaires/. Single source for the Preview route
// and growth/money/youngest-billionaires/ARTICLE.md (regenerate with
// `npx tsx scripts/render-youngest-billionaires-article.ts`).
// Every figure is Forbes' 1 March 2026 snapshot unless a sentence dates it otherwise.
export type ArticleBlock =
  | { type: "p"; text: string }
  | { type: "h2"; id: string; text: string }
  | { type: "ol" | "ul"; items: string[] }
  | { type: "map" }
  | { type: "ranking" }
  | { type: "selfmade" }
  | { type: "h3"; id: string; text: string }
  | { type: "table"; head: string[]; rows: string[][] };

const forbes =
  "https://www.forbes.com/sites/simonemelvin/2026/03/10/the-worlds-youngest-billionaires-2026/";
const facts =
  "https://www.forbes.com/sites/chasewithorn/2026/03/10/2026-worlds-billionaires-list-facts-and-figures/";
const brasil =
  "https://economicnewsbrasil.com.br/2026/08/28/bilionaria-mais-jovem-do-mundo-amelie-voigt/";
const mercor =
  "https://www.forbes.com.au/news/innovation/meet-the-worlds-three-youngest-self-made-billionaires/";
const jenner =
  "https://www.standardmedia.co.ke/business/amp/work-life/article/2001373285/kylie-jenner-is-not-a-billionaire-forbes-magazine-now-says";
const wang = "https://www.yahoo.com/news/25-old-college-dropout-now-214958041.html";
const nairametrics =
  "https://nairametrics.com/2026/03/10/alice-walton-tops-forbes-worlds-richest-women-list-again-beyonce-makes-debut/";
const pew =
  "https://www.pewresearch.org/short-reads/2019/01/17/where-millennials-end-and-generation-z-begins/";

export const youngestBillionairesArticle = {
  path: "/youngest-billionaires/",
  title: "The Youngest Billionaires in the World (2026)",
  seoTitle: "Youngest Billionaires in the World 2026: All 35 Under 30",
  description:
    "The youngest billionaire is Amelie Voigt Trejes, 20; the youngest self-made billionaires are Mercor's three 22-year-old founders. All 35 under-30 billionaires on Forbes' 2026 list, mapped and ranked.",
  dek: "All 35 under-30 billionaires on Forbes' 2026 list, mapped by citizenship and ranked by age. Ages and net worths as of 1 March 2026.",
  status: "draft" as const,
  blocks: [
    {
      type: "p",
      text: "The youngest billionaire in the world is Amelie Voigt Trejes, a 20-year-old Brazilian heir to the WEG industrial machinery fortune, worth $1.1 billion on Forbes' 2026 list (ages and net worths as of 1 March 2026). The youngest self-made billionaires are Mercor's three co-founders, Surya Midha, Brendan Foody and Adarsh Hiremath, each 22 and each worth $2.2 billion on the same date.",
    },
    {
      type: "p",
      text: `I went through every entry in [Forbes' World's Youngest Billionaires 2026](${forbes}), published 10 March 2026. Forbes counted a record 35 billionaires under 30 as of 1 March 2026, out of 3,428 billionaires in total, according to its [2026 facts and figures](${facts}). Together the 35 held $92.4 billion on that date. I checked each age and net worth against two secondary pages that cite the same Forbes data and found no numeric disagreement. This is a March 2026 snapshot, not a live October 2026 figure, and some people on it may have had birthdays since.`,
    },
    {
      type: "h2",
      id: "map",
      text: "Where are the youngest billionaires from?",
    },
    {
      type: "p",
      text: "Counted by citizenship, the 35 come from 12 countries as of 1 March 2026. The United States leads with 8, then Germany with 7 and Brazil with 6. Select a country on the map, or use the picker, to see who is behind each number.",
    },
    { type: "map" },
    {
      type: "p",
      text: "The map counts passports, not addresses. Firoz and Zahan Mistry are Irish citizens whose fortune comes from a stake in India's Tata Sons, so they sit under Ireland. Luana Lopes Lara is Brazilian and lives in the US, per Forbes. If you want residence inside America instead, my [map of billionaires by state](/how-many-billionaires-by-state/) uses a different, July 2025 dataset.",
    },
    {
      type: "h2",
      id: "youngest-billionaire",
      text: "Who is the youngest billionaire in the world?",
    },
    {
      type: "p",
      text: "Amelie Voigt Trejes is the youngest billionaire in the world on Forbes' 2026 list. She was 20 as of 1 March 2026, worth $1.1 billion through a stake of about 2% in WEG, the Brazilian industrial machinery company. She is one of five WEG heirs on the under-30 list, alongside the twins Pedro and Felipe Voigt Trejes and the sisters Livia and Dora Voigt de Assis.",
    },
    {
      type: "p",
      text: "Johannes von Baumbach of Germany was also 20 on 1 March 2026 and is far richer, at $6.6 billion from a stake in drugmaker Boehringer Ingelheim. Forbes calls him the second-youngest, so I keep its order: the source does not publish birth dates, and I could not verify them independently.",
    },
    {
      type: "p",
      text: `One dated caveat. Forbes Brasil's August 2026 survey, priced at 30 June 2026 and [reported by Economic News Brasil on 28 August 2026](${brasil}), put Voigt Trejes at R$6.7 billion and age 21. That is a different reference date and currency, with no US dollar figure published, so I do not mix it into the ranking.`,
    },
    {
      type: "h2",
      id: "top-10",
      text: "Who are the top 10 youngest billionaires?",
    },
    {
      type: "p",
      text: "These are the 10 youngest billionaires in the world, by age as of 1 March 2026, with Forbes' net worth on the same date. Ties at the same age keep the order in my dataset, which reverses Forbes' oldest-to-youngest article order.",
    },
    {
      type: "ol",
      items: [
        "Amelie Voigt Trejes, 20, $1.1B, WEG (Brazil, inherited)",
        "Johannes von Baumbach, 20, $6.6B, Boehringer Ingelheim (Germany, inherited)",
        "Livia Voigt de Assis, 21, $1.4B, WEG (Brazil, inherited)",
        "Clemente Del Vecchio, 21, $6.8B, Delfin / EssilorLuxottica (Italy, inherited)",
        "Kim Jung-youn, 22, $1.7B, Nexon (South Korea, inherited)",
        "Surya Midha, 22, $2.2B, Mercor (United States, self-made)",
        "Brendan Foody, 22, $2.2B, Mercor (United States, self-made)",
        "Adarsh Hiremath, 22, $2.2B, Mercor (United States, self-made)",
        "Kevin David Lehmann, 23, $4.9B, dm-drogerie markt (Germany, inherited)",
        "Pedro Voigt Trejes, 23, $1.1B, WEG (Brazil, inherited)",
      ],
    },
    {
      type: "p",
      text: "Pedro's twin, Felipe Voigt Trejes, is also 23 and also worth $1.1 billion as of 1 March 2026; he is 11th only because of that tie order. The top 10 held $30.2 billion combined on that date, and only three of them, the Mercor founders, are self-made.",
    },
    {
      type: "h2",
      id: "ranking",
      text: "All 35 billionaires under 30, ranked",
    },
    {
      type: "p",
      text: "Sort the full list by age, net worth, country or wealth type. Every figure in the table is as of 1 March 2026.",
    },
    { type: "ranking" },
    {
      type: "h2",
      id: "youngest-self-made",
      text: "Who is the youngest self-made billionaire?",
    },
    {
      type: "p",
      text: "The youngest self-made billionaires in the world are Surya Midha, Brendan Foody and Adarsh Hiremath, the three co-founders of AI hiring and data company Mercor. Each was 22 and worth $2.2 billion as of 1 March 2026. Forbes names Midha the world's youngest self-made billionaire; with no birth dates published, I list the three together.",
    },
    {
      type: "p",
      text: `They became billionaires in October 2025, when a $350 million funding round valued Mercor at $10 billion, led by Felicis Ventures, according to [Forbes' report on the round](${mercor}) published 31 October 2025. Forbes estimates each founder holds about 22% of the company. That made them younger than Mark Zuckerberg was when he first appeared on Forbes' billionaire list, at 23, in 2008. The title had belonged to Polymarket's Shayne Coplan for about 20 days. Later reports of talks at a $20 billion valuation have not, as far as I can find, closed as an announced round, so I keep Forbes' March figure.`,
    },
    {
      type: "p",
      text: "Twelve of the 35 under-30 billionaires are self-made, and every one of them built either AI software or a prediction market. The chart places each founder by age and sizes the dot by net worth.",
    },
    { type: "selfmade" },
    {
      type: "h3",
      id: "self-made-list",
      text: "Every self-made billionaire under 30",
    },
    {
      type: "table",
      head: ["Name", "Age", "Net worth", "Company"],
      rows: [
        ["Surya Midha", "22", "$2.2B", "Mercor"],
        ["Brendan Foody", "22", "$2.2B", "Mercor"],
        ["Adarsh Hiremath", "22", "$2.2B", "Mercor"],
        ["Michael Truell", "25", "$1.3B", "Cursor"],
        ["Aman Sanger", "25", "$1.3B", "Cursor"],
        ["Fabian Hedin", "26", "$1.6B", "Lovable"],
        ["Sualeh Asif", "26", "$1.3B", "Cursor"],
        ["Arvid Lunnemark", "26", "$1.3B", "Cursor"],
        ["Shayne Coplan", "27", "$1.0B", "Polymarket"],
        ["Alexandr Wang", "29", "$3.2B", "Scale AI"],
        ["Tarek Mansour", "29", "$1.3B", "Kalshi"],
        ["Luana Lopes Lara", "29", "$1.3B", "Kalshi"],
      ],
    },
    {
      type: "p",
      text: "Ages and net worths as of 1 March 2026 (Forbes). Combined, the 12 held $20.2 billion; Alexandr Wang is the richest of them and the Mercor trio the youngest.",
    },
    {
      type: "h3",
      id: "record-history",
      text: "Who held the record before Mercor?",
    },
    {
      type: "ul",
      items: [
        "**2008, Mark Zuckerberg, 23.** Facebook made him the youngest self-made billionaire, a record that lasted more than a decade.",
        `**2019, Kylie Jenner, 21.** Forbes named her the youngest self-made billionaire ever, then said in May 2020, after Coty's filings, that her business was smaller than presented and [she was not a billionaire](${jenner}).`,
        `**2022, Alexandr Wang, 25.** A funding round that valued Scale AI at $7.3 billion made his 15% stake worth about $1 billion, [as NextShark reported in June 2022, citing Forbes](${wang}).`,
        "**October 2025, Shayne Coplan, 27.** Polymarket's founder held the title for about 20 days.",
        "**October 2025, Midha, Foody and Hiremath, 22.** Mercor's $10 billion round.",
      ],
    },
    {
      type: "p",
      text: `Among women, Luana Lopes Lara of Kalshi is the youngest self-made billionaire. She was 29 on Forbes' March 2026 list, worth $1.3 billion, and took the title from Scale AI co-founder [Lucy Guo](/leaders/lucy-guo/), then 31, according to [Forbes' 2026 coverage of women billionaires](${nairametrics}). By Forbes' June 2026 self-made women ranking she was 30 and worth $2.6 billion.`,
    },
    {
      type: "p",
      text: "I have traced one of these fortunes in depth in my [Michael Truell net worth](/michael-truell-net-worth/) file, and how Cursor is owned in [who owns Cursor](/who-owns-cursor/). For how I weigh the evidence and limits behind an AI investor's estimated fortune, see my [Daniel Gross net worth](/daniel-gross-net-worth/) investigation. Startup valuations have moved since March 2026, and I have not re-verified these fortunes against later rounds, so treat them as March figures. For the oldest and biggest fortunes, see the [richest women in the world](/richest-women-in-the-world/) and the [richest person in every state](/richest-person-in-every-state/).",
    },
    {
      type: "h2",
      id: "gen-z",
      text: "Are there any Gen Z billionaires?",
    },
    {
      type: "p",
      text: `Yes. Using [Pew Research Center's definition](${pew}) of Gen Z as anyone born in 1997 or later, at least 29 of the 35 under-30 billionaires are Gen Z. Everyone aged 28 or younger on 1 March 2026 was born after 1 March 1997. The six who were 29 on that date could have been born in 1996 or early 1997, and the sources I opened do not publish birth dates, so I do not count them.`,
    },
    {
      type: "p",
      text: "Of those 29 Gen Z billionaires, 9 are self-made as of 1 March 2026: the three Mercor founders, the four Cursor co-founders, Fabian Hedin and Shayne Coplan. The rest inherited. For what typical US household wealth looks like by age, see my guide to [net worth by age](/net-worth-by-age/).",
    },
    {
      type: "h2",
      id: "inherited-vs-self-made",
      text: "Inherited vs self-made",
    },
    {
      type: "p",
      text: "Inheritance still dominates. As of 1 March 2026, 23 of the 35 under-30 billionaires inherited their fortunes and 12 are self-made. The inherited group held $72.2 billion, against $20.2 billion for the self-made group, and its median net worth was $1.9 billion against $1.3 billion.",
    },
    {
      type: "p",
      text: "Age splits the two groups cleanly. Of the 15 people under 25 on 1 March 2026, 12 inherited; the only self-made billionaires that young are the three Mercor founders. Family clusters account for much of the inherited side: five WEG heirs from Brazil, and four members of Germany's von Baumbach family, whose Boehringer Ingelheim stakes came to $26.4 billion between them.",
    },
    {
      type: "p",
      text: "Nationality splits them too. All eight US citizens on the list are self-made as of 1 March 2026, while every under-30 billionaire from Germany, Italy, Ireland, South Korea, France, Norway, China and the UAE is classed as inherited. One borderline case: Abbas Sajwani founded AHS Properties in 2021, but Forbes does not mark him self-made because he is the son of DAMAC founder Hussain Sajwani, so I label him inherited.",
    },
    {
      type: "h2",
      id: "richest-kid",
      text: "Who is the richest kid in the world?",
    },
    {
      type: "p",
      text: "Forbes' 2026 list has no one under 20, so it cannot name a billionaire child or teenager. The youngest people on it were 20 as of 1 March 2026. The richest of those two 20-year-olds is Johannes von Baumbach, at $6.6 billion. The richest person under 30 is a tie between Clemente Del Vecchio, 21, and Luca Del Vecchio, 24, each worth $6.8 billion on the same date through a stake of about 12.5% in Delfin, the holding company tied to EssilorLuxottica.",
    },
    {
      type: "h2",
      id: "method",
      text: "Method",
    },
    {
      type: "ul",
      items: [
        `List date: [Forbes' World's Youngest Billionaires 2026](${forbes}), published 10 March 2026 and updated 17 March 2026, with net worths as of 1 March 2026. Research checked 16 October 2026.`,
        "Self-made section expanded 11 December 2026 with the record history and the full self-made list; figures remain Forbes' 1 March 2026 snapshot.",
        "Ages are ages at the list date, 1 March 2026, as Forbes reported them. Some people may have had birthdays since.",
        "Inherited means not marked self-made by Forbes. I follow Forbes' self-made flag and do not reclassify anyone.",
        "Ties at the same age are ordered as in my dataset, which reverses Forbes' oldest-to-youngest article order. Forbes does not publish birth dates, so I could not verify the order within an age.",
        "Countries are citizenship, not residence. Net worths are Forbes' US dollar estimates on 1 March 2026; I did not use Bloomberg figures.",
        "I cross-checked every figure against two secondary pages that republish the Forbes data, ValueAddVC and Visual Capitalist. No numbers disagreed; I use Forbes' spelling of names where Visual Capitalist differs.",
      ],
    },
  ] satisfies ArticleBlock[],
  sources: [
    {
      id: "forbes-youngest",
      title: "The World's Youngest Billionaires 2026: 35 Under 30",
      url: forbes,
      publisher: "Forbes, Simone Melvin",
      publishedAt: "10 March 2026, updated 17 March 2026",
      evidence:
        "Ages, net worths, sources of wealth and self-made flags as of 1 March 2026.",
    },
    {
      id: "forbes-facts",
      title:
        "Inside Forbes' 2026 Billionaires List: More Than 3,400 Worth $20 Trillion",
      url: facts,
      publisher: "Forbes, Chase Peterson-Withorn",
      publishedAt: "10 March 2026",
      evidence: "Record 3,428 billionaires and 35 under 30 as of 1 March 2026.",
    },
    {
      id: "valueaddvc",
      title: "Youngest Billionaires 2026: All 35 Under 30 on the Forbes List",
      url: "https://valueaddvc.com/tools/forbes-under30-billionaires",
      publisher: "ValueAddVC",
      publishedAt: "Accessed 16 October 2026",
      evidence:
        "Secondary cross-check of the Forbes figures; no disagreements.",
    },
    {
      id: "visual-capitalist",
      title: "Ranked: The Youngest Billionaires in 2026",
      url: "https://www.visualcapitalist.com/cp/ranked-the-youngest-billionaires-in-2026/",
      publisher: "Visual Capitalist",
      publishedAt: "18 May 2026",
      evidence:
        "Secondary cross-check of the Forbes figures; no disagreements.",
    },
    {
      id: "economic-news-brasil",
      title: "Brasileira de 21 anos e a bilionaria mais jovem do mundo",
      url: brasil,
      publisher: "Economic News Brasil",
      publishedAt: "28 August 2026",
      evidence:
        "Forbes Brasil survey priced 30 June 2026: R$6.7 billion, age 21.",
    },
    {
      id: "forbes-mercor",
      title: "Meet the world's three youngest self-made billionaires",
      url: mercor,
      publisher: "Forbes Australia, Richard Nieva",
      publishedAt: "31 October 2025",
      evidence:
        "Mercor's $350 million round at a $10 billion valuation; founders 22 with about 22% each; Coplan held the title for 20 days; Zuckerberg was 23.",
    },
    {
      id: "kylie-jenner",
      title: "Kylie Jenner is not a billionaire, Forbes magazine now says",
      url: jenner,
      publisher: "The Standard",
      publishedAt: "May 2020",
      evidence: "Forbes withdrew Jenner's billionaire status after Coty's filings.",
    },
    {
      id: "wang-2022",
      title: "25-year-old college dropout is now the world's youngest self-made billionaire",
      url: wang,
      publisher: "NextShark via Yahoo News",
      publishedAt: "1 June 2022",
      evidence: "Wang, 25, 15% of Scale AI after a round at $7.3 billion, citing Forbes.",
    },
    {
      id: "forbes-women-2026",
      title: "Alice Walton tops Forbes world's richest women list again",
      url: nairametrics,
      publisher: "Nairametrics, citing Forbes",
      publishedAt: "10 March 2026",
      evidence: "Luana Lopes Lara, 29, youngest self-made woman billionaire, taking the title from Lucy Guo, 31.",
    },
    {
      id: "pew",
      title:
        "Defining generations: Where Millennials end and Generation Z begins",
      url: pew,
      publisher: "Pew Research Center",
      publishedAt: "17 January 2019",
      evidence: "Gen Z defined as born 1997 or later.",
    },
  ],
};
