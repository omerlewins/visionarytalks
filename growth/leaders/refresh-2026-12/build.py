"""Dec 3 2026 refresh: expand four /leaders/ profiles into full net worth pages.

Rewrites the Daniela Amodei, Greg Brockman, Ali Ghodsi and Lucy Guo records in
app/src/data/leader-profiles.json in place (same slug and path) and adds the new
sources and wealth-history points. Run from the repo root: python3 growth/leaders/refresh-2026-12/build.py
"""
import json

PROFILES = "app/src/data/leader-profiles.json"
HISTORY = "app/src/data/leader-wealth-history.json"
CHECKED = "2026-12-03"

SEC_424B4 = "https://www.sec.gov/Archives/edgar/data/2130357/000162828026074944/anthropicpbc-424b4.htm"
DANIELA_F4 = "https://www.sec.gov/Archives/edgar/data/2130357/000215812026000003/0002158120-26-000003-index.htm"
DARIO_F4 = "https://www.sec.gov/Archives/edgar/data/2130357/000215794726000004/0002157947-26-000004-index.htm"

new_sources = {
    "anthropic-424b4": ("Anthropic, PBC final IPO prospectus (Form 424B4, SEC EDGAR)", SEC_424B4, "SEC filing", "2026-11-19"),
    "daniela-form4": ("Daniela Amodei Form 4, Anthropic IPO share sale (SEC EDGAR)", DANIELA_F4, "SEC filing", "2026-11-23"),
    "dario-form4": ("Dario Amodei Form 4, Anthropic IPO share sale (SEC EDGAR)", DARIO_F4, "SEC filing", "2026-11-23"),
    "ant-price": ("Yahoo Finance: Anthropic (ANT) historical prices", "https://finance.yahoo.com/quote/ANT/history/", "Market data", "2026-12-02"),
    "ant-debut": ("CBS News: Anthropic shares gain 17% on first day of trading", "https://www.cbsnews.com/news/anthropic-ipo-nasdaq-debut-claude-ai/", "Independent reporting", "2026-11-19"),
    "fortune-daniela": ("Fortune: After Anthropic's IPO, Daniela Amodei is now the world's 15th richest woman", "https://fortune.com/2026/11/20/daniela-amodei-anthropic-ipo-richest-woman-billionaire-safety/", "Independent reporting", "2026-11-20"),
    "brockman-wiki": ("Wikipedia: Greg Brockman", "https://en.wikipedia.org/wiki/Greg_Brockman", "Reference biography", ""),
    "brockman-forbes-testimony": ("Forbes: Greg Brockman testifies stake in OpenAI worth nearly $30 billion", "https://www.forbes.com/sites/aliciapark/2026/05/04/greg-brockman-testifies-stake-in-openai-worth-nearly-30-billion-despite-investing-nothing/", "Independent reporting", "2026-05-04"),
    "brockman-ipo-ready": ("TechCrunch: OpenAI president Greg Brockman says company could be IPO ready in 2027", "https://techcrunch.com/2026/11/05/openai-president-greg-brockman-says-company-could-be-ipo-ready-in-2027/", "Independent reporting", "2026-11-05"),
    "openai-round-dec": ("CoinDesk, citing the Financial Times: OpenAI struggles to close $20 billion round after cutting valuation", "https://www.coindesk.com/markets/2026/12/01/openai-struggles-to-close-usd20-billion-round-after-cutting-valuation", "Independent reporting", "2026-12-01"),
    "ghodsi-wiki": ("Wikipedia: Ali Ghodsi", "https://en.wikipedia.org/wiki/Ali_Ghodsi", "Reference biography", ""),
    "databricks-cnbc": ("CNBC: Databricks wraps $5 billion funding round at $190 billion valuation", "https://www.cnbc.com/2026/08/13/databricks-funding-round-190-billion-valuation.html", "Independent reporting", "2026-08-13"),
    "databricks-225": ("The Next Web, citing the Wall Street Journal: Databricks in early talks to raise at a $225bn valuation", "https://thenextweb.com/news/databricks-valuation-225bn-funding-talks-ghodsi-ipo", "Independent reporting", "2026-11-21"),
    "guo-wiki": ("Wikipedia: Lucy Guo", "https://en.wikipedia.org/wiki/Lucy_Guo", "Reference biography", ""),
    "guo-forbes-2025": ("Forbes: Lucy Guo unseats Taylor Swift as the world's youngest self-made woman billionaire", "https://www.forbes.com/sites/kerryadolan/2025/04/17/this-ai-founder-lucy-guo-scale-ai-has-unseated-taylor-swift-as-the-worlds-youngest-self-made-woman-billionaire/", "Independent reporting", "2025-04-17"),
}

REVIEW_NOTE = (" Refreshed December 3, 2026 into a full net worth page with the latest Forbes real-time estimate"
               " and, where they exist, SEC filings and dated company records.")


def forbes(slug_id):
    return slug_id


daniela = {
    "role": "Anthropic cofounder, president and board chair",
    "hook": "The Anthropic IPO turned a private paper fortune into stock with a daily price",
    "dek": "Her net worth is now almost entirely Anthropic shares that trade on Nasdaq. Here is how many she owns, what she sold in the IPO and what she is paid.",
    "answer": "Forbes estimates Daniela Amodei net worth at $28.6 billion on December 3, 2026. Nearly all of it is Anthropic stock: SEC filings show she held 239.2 million shares after the November IPO, worth $26.7 billion at the December 2 close.",
    "seo": {
        "title": "Daniela Amodei Net Worth 2026: $28.6B After Anthropic IPO",
        "description": "Daniela Amodei net worth is $28.6B (Forbes, Dec 3, 2026). Her 239 million Anthropic shares, the $280M she sold in the IPO, her pay and bio.",
    },
    "wealth": {
        "display": "$28.6B",
        "value": 28.6,
        "date": CHECKED,
        "sourceId": "daniela-amodei-forbes",
        "basis": "Forbes real-time personal wealth estimate",
        "estimator": "Forbes",
        "paragraph": "[Forbes estimates Daniela Amodei net worth](https://www.forbes.com/profile/daniela-amodei/) at $28.6 billion on December 3, 2026, ranking her No. 86 in the world that day. Bloomberg put her at $24 billion on November 20, the day after the IPO, [according to Fortune](https://fortune.com/2026/11/20/daniela-amodei-anthropic-ipo-richest-woman-billionaire-safety/), making her the 15th richest woman in the world. The two figures differ mainly because Anthropic's share price rose between those dates. Before the IPO, the same Forbes profile valued her at $15.5 billion.",
    },
    "sections": [
        {
            "stage": "origin",
            "heading": "Who is Daniela Amodei?",
            "paragraphs": [
                "Daniela Amodei is the cofounder, president and board chair of Anthropic, the company behind the Claude AI models. She is 39, according to the [IPO prospectus](" + SEC_424B4 + "), and runs much of the business side of the company while her brother, Dario Amodei, is chief executive.",
                "She did not come from research. The prospectus says she studied English literature at UC Santa Cruz and worked at Stripe from May 2013 to July 2018, where Forbes says she started as a founding recruiter before becoming a risk manager. She then spent October 2018 to December 2020 at OpenAI as an engineering manager, vice president of people and vice president of safety and policy.",
                "In January 2021 she left OpenAI with Dario and five colleagues to start Anthropic. She is married to Holden Karnofsky, a cofounder of the charity evaluator GiveWell, who has worked at Anthropic since January 2025, the prospectus says.",
            ],
        },
        {
            "stage": "company",
            "heading": "How Daniela Amodei made her money",
            "paragraphs": [
                "Her fortune is her founder stake in Anthropic. Each of the seven cofounders held between 240.6 million and 244.2 million Class A shares before the IPO, according to the prospectus, and Daniela's 241.4 million shares were about 1.4% of the company on a fully diluted basis.",
                "For most of Anthropic's life those shares had no public price. Their value was set by funding rounds: Anthropic raised [$65 billion at a $965 billion valuation](https://www.anthropic.com/news/series-h) in May 2026, which is why Forbes valued her at $15.5 billion that summer.",
                "That changed on November 19, 2026. Anthropic sold 980 million shares at $83 each on Nasdaq under the ticker ANT, above its planned $70 to $78 range. The stock closed its first day at $97.17, up 17%, [CBS News reported](https://www.cbsnews.com/news/anthropic-ipo-nasdaq-debut-claude-ai/). It was the largest IPO on record, and it turned her stake into stock with a daily market price.",
            ],
        },
        {
            "stage": "strategy",
            "heading": "How many Anthropic shares Daniela Amodei owns",
            "paragraphs": [
                "Her [Form 4 filing of November 23, 2026](" + DANIELA_F4 + ") shows what she held after the IPO: 220,454,591 Class A shares directly and 18,770,000 shares through trusts she controls, a total of 239,224,591 shares. Some of the directly held figure is restricted stock units that are still vesting. Her husband separately holds 689,433 shares.",
                "She also sold. The same filing shows 3,378,378 shares sold to the IPO underwriters at $83 on November 20, which is $280.4 million before taxes and fees. Another 345,011 shares were withheld to cover taxes on vesting stock. The prospectus also says she sold shares in company tender offers in June 2025 and April 2026, without saying how many.",
                "Her control is larger than her economic stake. The seven cofounders hold a single Class F share through a Founder LLC that carries 50.1% of the votes on most matters, the prospectus says, and Daniela chairs the board.",
            ],
        },
        {
            "stage": "finding",
            "heading": "My calculation: what her Anthropic stake is worth",
            "paragraphs": [
                "My calculation: 239,224,591 shares at the December 2, 2026 close of $111.78 is $26.7 billion. At the $83 IPO price the same shares were worth $19.9 billion, very close to the $19.8 billion Forbes reported on IPO day. The share count comes from her [Form 4](" + DANIELA_F4 + "); the price from [Yahoo Finance](https://finance.yahoo.com/quote/ANT/history/).",
                "Add the $280.4 million from the IPO sale, earlier tender offer proceeds and her pay, and a total near Forbes's $28.6 billion is plausible. Forbes's December 3 figure also reflects that day's trading, when it showed her up 7.19%. I do not know her taxes, debts or what she has given away, so my figure is the value of her stock, not a full balance sheet.",
                "The useful rule of thumb: every $10 move in ANT changes the value of her shares by about $2.4 billion. Her net worth will now move with the stock market every day.",
            ],
        },
        {
            "stage": "company",
            "heading": "Daniela Amodei's salary and pay",
            "paragraphs": [
                "The prospectus lists her 2025 pay at $16.4 million: a $654,167 salary, stock awards valued at $9.26 million, options valued at $4.03 million and $2.46 million of other compensation. Dario's package was identical apart from the other compensation line, which came to $4.01 million.",
                "Those stock and option figures are accounting values on the grant date, not cash. Her pay is tiny next to her founder stake: her 2025 salary is worth about 0.002% of her shares at the December 2 price.",
            ],
        },
    ],
    "sourceIds": ["daniela-amodei-forbes", "fortune-daniela", "anthropic-424b4", "daniela-form4", "dario-form4", "ant-price", "ant-debut", "anthropic-h", "anthropic-labs", "anthropic-leadership"],
    "capital": [
        {"date": "January 2021", "event": "Anthropic founded", "amount": "Not disclosed", "valuation": "No valuation disclosed", "note": "Seven cofounders, including Daniela and Dario Amodei, left OpenAI to start the company.", "sourceId": "anthropic-424b4"},
        {"date": "June 2025 and April 2026", "event": "Tender offers", "amount": "Her share not disclosed", "valuation": "Company-run share sales", "note": "The prospectus says she sold shares in both tender offers; total buyer payments were $156.7 million and $4.66 billion.", "sourceId": "anthropic-424b4"},
        {"date": "May 28, 2026", "event": "Series H", "amount": "$65 billion", "valuation": "$965 billion post-money", "note": "Includes $15 billion of previously committed hyperscaler investment.", "sourceId": "anthropic-h"},
        {"date": "November 19, 2026", "event": "IPO on Nasdaq (ANT)", "amount": "980 million shares at $83", "valuation": "First-day close $97.17", "note": "Priced above the $70 to $78 range.", "sourceId": "anthropic-424b4"},
        {"date": "November 20, 2026", "event": "Her IPO share sale", "amount": "3,378,378 shares, $280.4 million", "valuation": "$83 a share", "note": "239,224,591 shares held afterward, directly and through trusts.", "sourceId": "daniela-form4"},
        {"date": "December 2, 2026", "event": "ANT close", "amount": "$111.78 a share", "valuation": "Her shares worth about $26.7 billion", "note": "My calculation from the Form 4 share count.", "sourceId": "ant-price"},
    ],
    "timeline": [
        {"date": "May 2013", "text": "Joins Stripe, where she later works as a risk manager.", "sourceId": "anthropic-424b4"},
        {"date": "October 2018", "text": "Joins OpenAI; roles include engineering manager and VP of safety and policy.", "sourceId": "anthropic-424b4"},
        {"date": "January 2021", "text": "Cofounds Anthropic as president.", "sourceId": "anthropic-424b4"},
        {"date": "March 2025", "text": "Forbes first counts her as a billionaire, at $1.2 billion.", "sourceId": "daniela-amodei-forbes"},
        {"date": "June 2026", "text": "Forbes values her at $15.5 billion after the Series H.", "sourceId": "daniela-amodei-forbes"},
        {"date": "November 19, 2026", "text": "Anthropic lists on Nasdaq at $83 a share and closes up 17%.", "sourceId": "ant-debut"},
        {"date": "November 20, 2026", "text": "Sells 3,378,378 shares in the IPO; Bloomberg puts her at $24 billion.", "sourceId": "daniela-form4"},
        {"date": "December 3, 2026", "text": "Forbes estimates her net worth at $28.6 billion.", "sourceId": "daniela-amodei-forbes"},
    ],
    "methodology": "I conduct independent document-based research for Visionary Talks. For this profile I read Anthropic's final IPO prospectus, the Form 4 filings Daniela and Dario Amodei made after the offering, Anthropic's Series H announcement and the current Forbes and Bloomberg estimates as reported. I valued her shares myself from the Form 4 share count and the closing price. Filings, third-party estimates and my calculations are labeled separately. The research check date is December 3, 2026; financial observations keep their own dates.",
    "notes": [
        "Share values are my calculations from SEC filings and the closing price, not a full personal balance sheet.",
        "Taxes, debts, charitable gifts and tender offer proceeds are not disclosed.",
        "Her husband's 689,433 shares are excluded from my total.",
    ],
    "quickFacts": [
        {"label": "Net worth", "value": "$28.6B (Forbes, December 3, 2026)", "sourceId": "daniela-amodei-forbes"},
        {"label": "Role", "value": "Cofounder, president and board chair of Anthropic", "sourceId": "anthropic-424b4"},
        {"label": "Age", "value": "39", "sourceId": "anthropic-424b4"},
        {"label": "Anthropic shares", "value": "239,224,591 after the IPO, directly and through trusts", "sourceId": "daniela-form4"},
        {"label": "Sold in the IPO", "value": "3,378,378 shares at $83, $280.4M", "sourceId": "daniela-form4"},
        {"label": "2025 pay", "value": "$16.4M, including a $654,167 salary", "sourceId": "anthropic-424b4"},
        {"label": "Education", "value": "BA in English literature, UC Santa Cruz", "sourceId": "anthropic-424b4"},
        {"label": "Earlier work", "value": "Stripe (2013 to 2018), OpenAI (2018 to 2020)", "sourceId": "anthropic-424b4"},
        {"label": "Family", "value": "Sister of CEO Dario Amodei; married to Holden Karnofsky", "sourceId": "anthropic-424b4"},
    ],
    "faq": [
        {"question": "What is Daniela Amodei's net worth?", "answer": "Forbes estimates it at $28.6 billion on December 3, 2026. Nearly all of it is Anthropic stock. At the December 2 close of $111.78, her 239.2 million shares were worth about $26.7 billion by my calculation.", "sourceId": "daniela-amodei-forbes"},
        {"question": "How many Anthropic shares does Daniela Amodei own?", "answer": "Her Form 4 filed November 23, 2026 shows 220,454,591 Class A shares held directly and 18,770,000 through trusts, a total of 239,224,591 shares. Her husband holds another 689,433.", "sourceId": "daniela-form4"},
        {"question": "Did Daniela Amodei sell shares in the Anthropic IPO?", "answer": "Yes. She sold 3,378,378 shares to the underwriters at $83 on November 20, 2026, or $280.4 million before taxes and fees. That was about 1.4% of her holding.", "sourceId": "daniela-form4"},
        {"question": "Who is richer, Daniela or Dario Amodei?", "answer": "They are almost even. After the IPO, Daniela reported 239.2 million shares and Dario 238.7 million, directly and through trusts. Both sold 3,378,378 shares in the offering. Forbes and Bloomberg estimates for the two move together with the stock.", "sourceId": "dario-form4"},
        {"question": "What is Daniela Amodei's salary?", "answer": "Her 2025 salary was $654,167, and her total 2025 compensation was $16.4 million including stock and option awards, according to the IPO prospectus.", "sourceId": "anthropic-424b4"},
        {"question": "Who is Daniela Amodei's husband?", "answer": "She is married to Holden Karnofsky, a cofounder of GiveWell and Open Philanthropy, who has worked at Anthropic since January 2025.", "sourceId": "anthropic-424b4"},
    ],
}

brockman = {
    "role": "OpenAI cofounder and president",
    "hook": "A founder stake worth tens of billions, with no public price yet",
    "dek": "Almost all of his fortune is OpenAI equity he testified cost him nothing. Here is what it is worth, how the number could change and where his money has gone.",
    "answer": "Forbes estimates Greg Brockman net worth at $25.5 billion on December 3, 2026. Almost all of it is his OpenAI stake, which he testified in May 2026 was worth nearly $30 billion. OpenAI is private, so the figure moves with each funding round.",
    "seo": {
        "title": "Greg Brockman Net Worth 2026: $25.5B and His OpenAI Stake",
        "description": "Greg Brockman net worth is $25.5B (Forbes, Dec 3, 2026). His OpenAI stake, the $30B testimony, Stripe, his donations and what an IPO could mean.",
    },
    "wealth": {
        "display": "$25.5B",
        "value": 25.5,
        "date": CHECKED,
        "sourceId": "greg-brockman-forbes",
        "basis": "Forbes real-time personal wealth estimate",
        "estimator": "Forbes",
        "paragraph": "[Forbes estimates Greg Brockman net worth](https://www.forbes.com/profile/greg-brockman/) at $25.5 billion on December 3, 2026, the same figure it used for the September 2026 Forbes 400. Forbes credits most of it to a stake of roughly 2.5% to 3% in OpenAI, plus earlier gains from Stripe. Because OpenAI's shares do not trade publicly, the estimate only changes when Forbes revisits the company's valuation.",
    },
    "sections": [
        {
            "stage": "origin",
            "heading": "Who is Greg Brockman?",
            "paragraphs": [
                "Greg Brockman is the cofounder and president of OpenAI, the company behind ChatGPT. He was born on November 29, 1987 and grew up in Thompson, North Dakota, [according to Wikipedia](https://en.wikipedia.org/wiki/Greg_Brockman). He went to Harvard, transferred to MIT and left in 2010 to join Stripe, the payments startup.",
                "At Stripe he became the company's first chief technology officer in 2013, [Forbes notes](https://www.forbes.com/profile/greg-brockman/), and left in 2015. In December 2015 he cofounded OpenAI as its CTO. [OpenAI named him president](https://openai.com/index/leadership-team-update/) in May 2022.",
                "He was removed from OpenAI's board on November 17, 2023, the day Sam Altman was fired, and quit in protest. Both returned within days. He took a sabbatical from August to November 2024 and then came back as president. He married his wife Anna at OpenAI's offices in 2019.",
            ],
        },
        {
            "stage": "company",
            "heading": "How Greg Brockman made his money",
            "paragraphs": [
                "Brockman's fortune is founder equity in OpenAI. Testifying in Elon Musk's lawsuit against OpenAI in May 2026, he agreed his stake was worth close to $30 billion and said he had put none of his own money into the company, [Forbes reported](https://www.forbes.com/sites/aliciapark/2026/05/04/greg-brockman-testifies-stake-in-openai-worth-nearly-30-billion-despite-investing-nothing/).",
                "That stake only became valuable because OpenAI changed shape. It started in 2015 as a nonprofit with $1 billion in pledges, [its founding post said](https://openai.com/index/introducing-openai/). It later added a capped-profit company and then a for-profit structure that lets employees and founders hold ordinary equity.",
                "Stripe is the smaller part of the story. Forbes mentions investments in Stripe alongside OpenAI but does not put a value on them, and Stripe has never disclosed what he holds.",
            ],
        },
        {
            "stage": "strategy",
            "heading": "OpenAI's valuation and IPO plans",
            "paragraphs": [
                "OpenAI's last completed valuation is $852 billion, set by the $122 billion it raised earlier in 2026. On December 1, 2026 the Financial Times reported, [via CoinDesk](https://www.coindesk.com/markets/2026/12/01/openai-struggles-to-close-usd20-billion-round-after-cutting-valuation), that OpenAI had cut a new fundraising target to up to $20 billion at a $1.25 trillion valuation, down from at least $1.4 trillion, and pushed its planned IPO to the first half of 2027.",
                "Brockman has been the public face of that plan. Asked at a Wall Street Journal conference on November 4, 2026 whether OpenAI could be ready to go public in 2027, he said \"I think so. Yes,\" [TechCrunch reported](https://techcrunch.com/2026/11/05/openai-president-greg-brockman-says-company-could-be-ipo-ready-in-2027/). He said annualized revenue grew 70% in the third quarter and that business customers are now the majority of revenue.",
                "He has also spent heavily on politics. Forbes says he and Anna gave a combined $75 million in 2025 to MAGA Inc. and Leading the Future, a super PAC that backs AI-friendly candidates.",
            ],
        },
        {
            "stage": "finding",
            "heading": "My calculation: what his OpenAI stake could be worth",
            "paragraphs": [
                "My calculation: Forbes puts his stake at 2.5% to 3%. At the $852 billion valuation that is $21.3 billion to $25.6 billion, which brackets the Forbes total. His own \"nearly $30 billion\" answer in court would imply about 3.5%, so his true stake may sit at the top of that range or above it.",
                "If the $1.25 trillion round closes, the same 2.5% to 3% would be worth $31.3 billion to $37.5 billion on paper. That would add $6 billion to $12 billion to his estimate without anything changing at OpenAI apart from the price investors pay.",
                "Two caveats. Private shares cannot easily be sold, and estimators often discount them. And OpenAI, which began as a [nonprofit in 2015](https://openai.com/index/introducing-openai/), has never published a founder ownership table. Anthropic only did so in its IPO prospectus. Until OpenAI files one, every figure for him, including mine, is an estimate.",
            ],
        },
        {
            "stage": "finding",
            "heading": "Greg Brockman's net worth over time",
            "paragraphs": [
                "Brockman joined the Forbes 400 for the first time in September 2026 at $25.5 billion, ranked No. 45, after the May testimony put a public number on his stake. Bloomberg's index also had him at $25.5 billion in mid-2026.",
                "Before 2026 there was no credible public estimate. His wealth moved in steps with OpenAI's funding rounds rather than with a stock price, which is why the chart on this page has few points.",
            ],
        },
    ],
    "sourceIds": ["greg-brockman-forbes", "brockman-forbes-testimony", "brockman-ap", "brockman-wiki", "brockman-ipo-ready", "openai-round-dec", "openai-formation", "openai-2022", "brockman-blog"],
    "capital": [
        {"date": "December 2015", "event": "OpenAI founded as a nonprofit", "amount": "$1 billion in pledges", "valuation": "No valuation", "note": "Brockman named CTO. Pledges are commitments, not cash received.", "sourceId": "openai-formation"},
        {"date": "May 2022", "event": "Named president", "amount": "Not applicable", "valuation": "Not applicable", "note": "Mira Murati became CTO.", "sourceId": "openai-2022"},
        {"date": "Early 2026", "event": "Funding round", "amount": "$122 billion", "valuation": "$852 billion", "note": "The latest completed valuation.", "sourceId": "openai-round-dec"},
        {"date": "May 4, 2026", "event": "Trial testimony", "amount": "Stake worth nearly $30 billion", "valuation": "$852 billion company value", "note": "He said he invested none of his own money.", "sourceId": "brockman-forbes-testimony"},
        {"date": "December 1, 2026", "event": "New round in progress", "amount": "Up to $20 billion (reported)", "valuation": "$1.25 trillion target", "note": "IPO pushed to the first half of 2027, per the Financial Times.", "sourceId": "openai-round-dec"},
    ],
    "timeline": [
        {"date": "November 29, 1987", "text": "Born; grows up in Thompson, North Dakota.", "sourceId": "brockman-wiki"},
        {"date": "2010", "text": "Leaves MIT to join Stripe; becomes its first CTO in 2013.", "sourceId": "greg-brockman-forbes"},
        {"date": "December 2015", "text": "Cofounds OpenAI as CTO.", "sourceId": "openai-formation"},
        {"date": "May 2022", "text": "Becomes OpenAI president.", "sourceId": "openai-2022"},
        {"date": "November 2023", "text": "Removed from the board and quits; returns days later with Sam Altman.", "sourceId": "brockman-wiki"},
        {"date": "May 2026", "text": "Testifies his OpenAI stake is worth nearly $30 billion.", "sourceId": "brockman-forbes-testimony"},
        {"date": "September 2026", "text": "Debuts on the Forbes 400 at $25.5 billion.", "sourceId": "greg-brockman-forbes"},
        {"date": "November 4, 2026", "text": "Says OpenAI could be ready for an IPO in 2027.", "sourceId": "brockman-ipo-ready"},
    ],
    "methodology": "I conduct independent document-based research for Visionary Talks. For this profile I read the current Forbes profile, Forbes and Associated Press reporting on his May 2026 testimony, OpenAI's own announcements and recent reporting on OpenAI's fundraising and IPO plans. I calculated stake values myself from the ownership range Forbes reports and the reported valuations. OpenAI has not published a founder ownership table, so these are estimates. The research check date is December 3, 2026; financial observations keep their own dates.",
    "notes": [
        "OpenAI has not disclosed founder ownership; the 2.5% to 3% range is Forbes's estimate.",
        "Stake values at $1.25 trillion assume a round that had not closed on December 3, 2026.",
        "Political donation totals are as reported by Forbes.",
    ],
    "quickFacts": [
        {"label": "Net worth", "value": "$25.5B (Forbes, December 3, 2026)", "sourceId": "greg-brockman-forbes"},
        {"label": "Role", "value": "OpenAI cofounder and president", "sourceId": "openai-2022"},
        {"label": "Age", "value": "39 (born November 29, 1987)", "sourceId": "brockman-wiki"},
        {"label": "Main asset", "value": "OpenAI stake, estimated at 2.5% to 3%", "sourceId": "greg-brockman-forbes"},
        {"label": "Stake value he testified to", "value": "Nearly $30B (May 2026)", "sourceId": "brockman-forbes-testimony"},
        {"label": "Earlier work", "value": "Stripe, first CTO (2013 to 2015)", "sourceId": "greg-brockman-forbes"},
        {"label": "Education", "value": "Harvard and MIT, left without a degree", "sourceId": "brockman-wiki"},
        {"label": "Hometown", "value": "Thompson, North Dakota", "sourceId": "brockman-wiki"},
        {"label": "Residence", "value": "San Francisco", "sourceId": "greg-brockman-forbes"},
    ],
    "faq": [
        {"question": "What is Greg Brockman's net worth?", "answer": "Forbes estimates it at $25.5 billion on December 3, 2026. Almost all of it is his stake in OpenAI, with smaller gains from his early years at Stripe.", "sourceId": "greg-brockman-forbes"},
        {"question": "How much of OpenAI does Greg Brockman own?", "answer": "OpenAI has not disclosed it. Forbes estimates 2.5% to 3%. In May 2026 he testified that his stake was worth nearly $30 billion when OpenAI was valued at $852 billion, which works out to about 3.5%.", "sourceId": "brockman-forbes-testimony"},
        {"question": "How did Greg Brockman get rich?", "answer": "He cofounded OpenAI in 2015 and received founder equity when it moved to a for-profit structure. He testified that he invested none of his own money. Before that he was Stripe's first CTO.", "sourceId": "brockman-forbes-testimony"},
        {"question": "Will an OpenAI IPO make Greg Brockman richer?", "answer": "Possibly. He said in November 2026 that OpenAI could be IPO-ready in 2027. At a $1.25 trillion valuation, a 2.5% to 3% stake would be worth $31 billion to $38 billion on paper, by my calculation.", "sourceId": "brockman-ipo-ready"},
        {"question": "How old is Greg Brockman?", "answer": "He is 39. He was born on November 29, 1987 and grew up in Thompson, North Dakota.", "sourceId": "brockman-wiki"},
    ],
}

ghodsi = {
    "role": "Databricks cofounder and CEO",
    "hook": "A Berkeley researcher who turned Apache Spark into a $190 billion company",
    "dek": "His fortune is a private Databricks stake that grows with every funding round. Here is how he built it and what the next round could do to it.",
    "answer": "Forbes estimates Ali Ghodsi net worth at $7.6 billion on December 3, 2026. It rests on his stake in Databricks, the data and AI company he cofounded in 2013 and has run since 2016, which was valued at $190 billion in August 2026.",
    "seo": {
        "title": "Ali Ghodsi Net Worth 2026: $7.6B and His Databricks Stake",
        "description": "Ali Ghodsi net worth is $7.6B (Forbes, Dec 3, 2026). His Databricks stake, the $190B valuation, the $225B talks, his IPO plans and his bio.",
    },
    "wealth": {
        "display": "$7.6B",
        "value": 7.6,
        "date": CHECKED,
        "sourceId": "ali-ghodsi-forbes",
        "basis": "Forbes real-time personal wealth estimate",
        "estimator": "Forbes",
        "paragraph": "[Forbes estimates Ali Ghodsi net worth](https://www.forbes.com/profile/ali-ghodsi/) at $7.6 billion on December 3, 2026. Forbes ties it to his Databricks stake and the company's [$190 billion valuation in August 2026](https://www.cnbc.com/2026/08/13/databricks-funding-round-190-billion-valuation.html), but does not publish his ownership percentage. Databricks is private and has not disclosed it either.",
    },
    "sections": [
        {
            "stage": "origin",
            "heading": "Who is Ali Ghodsi?",
            "paragraphs": [
                "Ali Ghodsi is the cofounder and chief executive of Databricks, the data and AI software company. He was born in Iran in 1978 and holds Swedish and American citizenship, [according to Wikipedia](https://en.wikipedia.org/wiki/Ali_Ghodsi). Forbes lists his age as 47 and his home as San Francisco.",
                "He studied in Sweden, earning a master's in computer engineering and an MBA from Mid Sweden University and, in 2006, a PhD in distributed computing from KTH Royal Institute of Technology. In 2009 he went to UC Berkeley as a visiting scholar.",
                "At Berkeley he worked on the open-source projects Apache Mesos and Apache Spark. He also co-wrote the 2011 paper on [Dominant Resource Fairness](https://www.usenix.org/conference/nsdi11/dominant-resource-fairness-fair-allocation-multiple-resource-types), a method for sharing computing resources fairly across users.",
            ],
        },
        {
            "stage": "company",
            "heading": "How Ali Ghodsi made his money",
            "paragraphs": [
                "In 2013 Ghodsi and six other Berkeley researchers behind Spark founded Databricks to sell a managed version of it. Forbes says he started as a part-time engineer and was asked to lead the company in 2016, when it was struggling to make money. He became CEO that January, the [company's biography says](https://www.databricks.com/dataaisummit/speaker/ali-ghodsi).",
                "Under him Databricks grew into one of the most valuable private software companies. It was valued at [$43 billion in September 2023](https://www.prnewswire.com/news-releases/databricks-raises-series-i-investment-at-43b-valuation-301927440.html) and at $190 billion after raising $5 billion in August 2026, led by Coatue. It said its revenue run-rate had passed $7 billion.",
                "His wealth is almost all paper. Databricks shares do not trade publicly, so his net worth is set by what investors pay in each new round, and by occasional employee share sales.",
            ],
        },
        {
            "stage": "strategy",
            "heading": "The next Databricks round and the IPO question",
            "paragraphs": [
                "On November 21, 2026 the Wall Street Journal reported that Databricks was in early talks to raise several billion dollars at about $225 billion, nearly 20% above the August price, [The Next Web reported](https://thenextweb.com/news/databricks-valuation-225bn-funding-talks-ghodsi-ipo). The talks had not produced a deal as of December 3.",
                "Ghodsi keeps saying an IPO will come, just not yet. \"We will go public. We are going to be public,\" he said on the All-In podcast in November, adding that right now there is \"just too much up and down\" in AI. He has called 2026 a poor year to list with Anthropic, SpaceX and OpenAI competing for investors.",
                "He says Databricks is growing 70% to 80% a year and wants that above 100%. That growth rate is what investors are paying for.",
            ],
        },
        {
            "stage": "finding",
            "heading": "My calculation: what each percent of Databricks is worth",
            "paragraphs": [
                "Ghodsi's exact stake has never been published, so I will not invent one. What I can do is show the arithmetic. At $190 billion, every 1% of Databricks is worth $1.9 billion. At the reported $225 billion, it would be worth $2.25 billion.",
                "Forbes's $7.6 billion equals 4% of $190 billion. If Forbes's estimate rose in line with the company's value, a $225 billion round would lift it to about $9.0 billion. That is my illustration, not a disclosed holding, and Forbes may also apply discounts for private shares.",
                "For context, Databricks was worth $43 billion at its [Series I in 2023](https://www.prnewswire.com/news-releases/databricks-raises-series-i-investment-at-43b-valuation-301927440.html). Its value has risen about 4.4 times since then, so the paper value of every founder's stake has too, minus any dilution from new shares.",
            ],
        },
        {
            "stage": "finding",
            "heading": "Ali Ghodsi's net worth over time",
            "paragraphs": [
                "Forbes first estimated his fortune at $1.8 billion in August 2021, after Databricks' Series H at $38 billion. By October 2026 it was $7.6 billion.",
                "Each jump followed a funding round rather than a stock price, so his net worth moves in steps. The next step will be the round now under discussion, or an IPO.",
            ],
        },
    ],
    "sourceIds": ["ali-ghodsi-forbes", "databricks-cnbc", "databricks-225", "ghodsi-wiki", "ali-bio", "drf", "databricks-series-i", "databricks-round"],
    "capital": [
        {"date": "2013", "event": "Databricks founded", "amount": "Not disclosed", "valuation": "No valuation disclosed", "note": "Seven Berkeley researchers behind Apache Spark.", "sourceId": "ali-bio"},
        {"date": "January 2016", "event": "Ghodsi becomes CEO", "amount": "Not applicable", "valuation": "Not applicable", "note": "He had led engineering and product.", "sourceId": "ali-bio"},
        {"date": "September 2023", "event": "Series I", "amount": "More than $500 million", "valuation": "$43 billion", "note": "Company announcement.", "sourceId": "databricks-series-i"},
        {"date": "August 13, 2026", "event": "Funding round", "amount": "$5 billion", "valuation": "$190 billion", "note": "Led by Coatue; revenue run-rate above $7 billion.", "sourceId": "databricks-cnbc"},
        {"date": "November 21, 2026", "event": "New round talks (reported)", "amount": "Several billion dollars", "valuation": "About $225 billion", "note": "Early talks reported by the Wall Street Journal; not closed.", "sourceId": "databricks-225"},
    ],
    "timeline": [
        {"date": "1978", "text": "Born in Iran.", "sourceId": "ghodsi-wiki"},
        {"date": "2006", "text": "Earns a PhD in distributed computing from KTH in Stockholm.", "sourceId": "ali-bio"},
        {"date": "2009", "text": "Joins UC Berkeley as a visiting scholar; works on Mesos and Spark.", "sourceId": "ghodsi-wiki"},
        {"date": "2013", "text": "Cofounds Databricks.", "sourceId": "ali-ghodsi-forbes"},
        {"date": "January 2016", "text": "Becomes CEO.", "sourceId": "ali-bio"},
        {"date": "August 2026", "text": "Databricks raises $5 billion at $190 billion.", "sourceId": "databricks-cnbc"},
        {"date": "November 2026", "text": "Reported talks to raise at about $225 billion; says an IPO will come later.", "sourceId": "databricks-225"},
    ],
    "methodology": "I conduct independent document-based research for Visionary Talks. For this profile I read the current Forbes profile, Databricks' own biography and funding announcements, reporting on the August 2026 round and the November 2026 talks, and his published research. Databricks has not disclosed his ownership, so I show per-percent arithmetic instead of guessing a stake. The research check date is December 3, 2026; financial observations keep their own dates.",
    "notes": [
        "His Databricks ownership percentage is not public.",
        "The $225 billion figure is from reported early talks, not a closed round.",
    ],
    "quickFacts": [
        {"label": "Net worth", "value": "$7.6B (Forbes, December 3, 2026)", "sourceId": "ali-ghodsi-forbes"},
        {"label": "Role", "value": "Databricks cofounder and CEO since January 2016", "sourceId": "ali-bio"},
        {"label": "Age", "value": "47, per Forbes", "sourceId": "ali-ghodsi-forbes"},
        {"label": "Databricks valuation", "value": "$190B (August 2026); talks at about $225B reported", "sourceId": "databricks-cnbc"},
        {"label": "Ownership", "value": "Not disclosed", "sourceId": None},
        {"label": "Education", "value": "PhD, KTH Royal Institute of Technology (2006)", "sourceId": "ali-bio"},
        {"label": "Known for", "value": "Apache Spark and Apache Mesos at UC Berkeley", "sourceId": "ghodsi-wiki"},
        {"label": "Citizenship", "value": "Swedish and American; born in Iran", "sourceId": "ghodsi-wiki"},
        {"label": "Residence", "value": "San Francisco", "sourceId": "ali-ghodsi-forbes"},
    ],
    "faq": [
        {"question": "What is Ali Ghodsi's net worth?", "answer": "Forbes estimates it at $7.6 billion on December 3, 2026, almost all from his stake in Databricks.", "sourceId": "ali-ghodsi-forbes"},
        {"question": "How much of Databricks does Ali Ghodsi own?", "answer": "It is not public. At the $190 billion valuation, each 1% of Databricks is worth $1.9 billion; Forbes's $7.6 billion estimate is equal to 4%, but neither Forbes nor Databricks says that is his stake.", "sourceId": "ali-ghodsi-forbes"},
        {"question": "Is Databricks going public?", "answer": "Ghodsi says it will, but not yet. In November 2026 he said \"We will go public\" but that AI markets have too much up and down right now. No IPO filing had been made as of December 3, 2026.", "sourceId": "databricks-225"},
        {"question": "Where is Ali Ghodsi from?", "answer": "He was born in Iran in 1978, studied in Sweden and holds Swedish and American citizenship. He lives in San Francisco.", "sourceId": "ghodsi-wiki"},
        {"question": "What is Databricks worth?", "answer": "It was valued at $190 billion after a $5 billion round in August 2026. In November 2026 it was reported to be in early talks to raise at about $225 billion.", "sourceId": "databricks-cnbc"},
    ],
}

guo = {
    "role": "Passes founder and CEO; Scale AI cofounder",
    "hook": "She left Scale AI in 2018 but kept the stake that made her a billionaire",
    "dek": "Lucy Guo runs Passes, but her fortune comes from a company she left years ago. Here is who she is, what she owns and how her net worth adds up.",
    "answer": "Forbes estimates Lucy Guo net worth at $1.5 billion on December 3, 2026. Most of it comes from the roughly 3% of Scale AI she kept after leaving in 2018. She is 32 and runs Passes, the creator platform she founded in 2022.",
    "seo": {
        "title": "Lucy Guo Net Worth 2026: $1.5B, Scale AI Stake and Passes",
        "description": "Lucy Guo net worth is $1.5B (Forbes, Dec 3, 2026). Her bio, the Scale AI stake behind her fortune, Meta's deal, Passes and how old she is.",
    },
    "wealth": {
        "display": "$1.5B",
        "value": 1.5,
        "date": CHECKED,
        "sourceId": "lucy-guo-forbes",
        "basis": "Forbes real-time personal wealth estimate",
        "estimator": "Forbes",
        "paragraph": "[Forbes estimates Lucy Guo net worth](https://www.forbes.com/profile/lucy-guo/) at $1.5 billion on December 3, 2026. Forbes says she still owns roughly 3% of Scale AI, the source of most of her fortune. [Meta's June 2025 deal](https://scale.com/blog/scale-ai-announces-next-phase-of-company-evolution) valued Scale at more than $29 billion and paid cash out to shareholders, which is what pushed her into the billionaire ranks.",
    },
    "sections": [
        {
            "stage": "origin",
            "heading": "Who is Lucy Guo?",
            "paragraphs": [
                "Lucy Guo is a tech founder and investor best known for cofounding Scale AI and for running Passes, a platform that lets creators sell subscriptions and content to fans. She was born on October 14, 1994 in California and grew up in Fremont, the daughter of Chinese immigrants who worked as electrical engineers, [according to Wikipedia](https://en.wikipedia.org/wiki/Lucy_Guo). She is 32 and lives in Los Angeles, Forbes says.",
                "She studied computer science at Carnegie Mellon and dropped out in 2014 after winning a Thiel Fellowship, the $100,000 grant Peter Thiel gives young people to leave college and build companies. She interned at Facebook and was Snapchat's first female designer before working at Quora, where she met Alexandr Wang.",
                "Guo and Wang founded Scale AI in 2016 to label the data that AI models learn from. She left in 2018 after a falling-out with Wang, Forbes says. In 2019 she started an early-stage venture firm, Backend Capital, and in 2022 she founded Passes.",
            ],
        },
        {
            "stage": "company",
            "heading": "How Lucy Guo made her money",
            "paragraphs": [
                "Her money comes from the Scale stake she kept when she left. Scale became the main data supplier to AI labs, and in June 2025 Meta invested about $14.3 billion for a 49% non-voting stake, valuing the company at more than $29 billion. [Scale's announcement](https://scale.com/blog/scale-ai-announces-next-phase-of-company-evolution) said the money would be distributed to shareholders and vested equity holders, who could keep their remaining shares.",
                "In April 2025, as the Meta talks were reported, Forbes counted her as a billionaire and [named her the world's youngest self-made woman billionaire](https://www.forbes.com/sites/kerryadolan/2025/04/17/this-ai-founder-lucy-guo-scale-ai-has-unseated-taylor-swift-as-the-worlds-youngest-self-made-woman-billionaire/), ahead of Taylor Swift. She held that title until late 2025, when Kalshi cofounder Luana Lopes Lara took it.",
                "Wang left Scale to run Meta's superintelligence lab as part of the deal. Guo had no role in it beyond being a shareholder.",
            ],
        },
        {
            "stage": "strategy",
            "heading": "Passes, her current company",
            "paragraphs": [
                "Passes, founded in 2022, competes with platforms like OnlyFans and Patreon. It raised a $40 million Series A in 2024 and bought the rival Fanhouse, per Wikipedia; Forbes puts total funding at $50 million. Passes has not published revenue or a valuation, so it is not a known source of her wealth yet.",
                "The company has faced legal trouble. In 2025 a creator sued Passes and Guo, alleging the platform distributed sexual abuse material of her as a minor. Passes and Guo rejected the allegations as baseless. A rival platform, Fanfix, also sued Passes in 2024 alleging anti-competitive practices. I found no final ruling in either case as of December 3, 2026.",
            ],
        },
        {
            "stage": "finding",
            "heading": "My calculation: how her $1.5 billion adds up",
            "paragraphs": [
                "My calculation: 3% of Scale at the $29 billion valuation in [Meta's deal](https://scale.com/blog/scale-ai-announces-next-phase-of-company-evolution) is about $870 million. That is the value of the shares, not cash, and it uses a 2025 valuation because Scale has not raised at a new price since.",
                "That leaves roughly $630 million of the Forbes total for everything else: cash she received from the Meta distribution, her Passes stake, Backend Capital's investments and other assets. None of those has been disclosed, so I cannot split the remainder further.",
                "The weak point in her net worth is the same as its strength: one private holding in one company. Scale has not been priced since the Meta deal. If a later sale or funding round valued it lower, her estimate would fall with it.",
            ],
        },
        {
            "stage": "finding",
            "heading": "Lucy Guo's net worth over time",
            "paragraphs": [
                "Forbes put her at $1.25 billion in mid-2025, $1.4 billion at the end of 2025 and $1.5 billion through the second half of 2026. The changes are small because the value of Scale has barely moved since the Meta deal.",
            ],
        },
    ],
    "sourceIds": ["lucy-guo-forbes", "guo-forbes-2025", "guo-wiki", "scale-meta", "passes-team", "passes-guo-bio"],
    "capital": [
        {"date": "2016", "event": "Scale AI founded", "amount": "Not disclosed", "valuation": "No valuation disclosed", "note": "Cofounded with Alexandr Wang.", "sourceId": "guo-wiki"},
        {"date": "2018", "event": "Leaves Scale", "amount": "Not applicable", "valuation": "Not applicable", "note": "She kept her equity; Forbes estimates about 3% today.", "sourceId": "lucy-guo-forbes"},
        {"date": "2022", "event": "Founds Passes", "amount": "$40 million Series A in 2024", "valuation": "Not disclosed", "note": "Forbes puts total funding at $50 million.", "sourceId": "guo-wiki"},
        {"date": "June 12, 2025", "event": "Meta invests in Scale", "amount": "About $14.3 billion for 49%", "valuation": "More than $29 billion", "note": "Proceeds distributed to shareholders, who could keep equity.", "sourceId": "scale-meta"},
    ],
    "timeline": [
        {"date": "October 14, 1994", "text": "Born in California; grows up in Fremont.", "sourceId": "guo-wiki"},
        {"date": "2014", "text": "Leaves Carnegie Mellon as a Thiel Fellow.", "sourceId": "guo-wiki"},
        {"date": "2016", "text": "Cofounds Scale AI with Alexandr Wang.", "sourceId": "guo-wiki"},
        {"date": "2018", "text": "Leaves Scale but keeps her shares.", "sourceId": "lucy-guo-forbes"},
        {"date": "2019", "text": "Launches Backend Capital.", "sourceId": "guo-wiki"},
        {"date": "2022", "text": "Founds Passes.", "sourceId": "passes-guo-bio"},
        {"date": "April 2025", "text": "Forbes names her the youngest self-made woman billionaire.", "sourceId": "guo-forbes-2025"},
        {"date": "June 2025", "text": "Meta's Scale deal values the company at more than $29 billion.", "sourceId": "scale-meta"},
    ],
    "methodology": "I conduct independent document-based research for Visionary Talks. For this profile I read the current Forbes profile and its 2025 billionaire report, Scale AI's announcement of the Meta investment, Passes' own pages and reference biographies. I calculated the Scale stake value myself from Forbes's ownership estimate and the deal valuation. Her cash, Passes stake and liabilities are not disclosed. The research check date is December 3, 2026; financial observations keep their own dates.",
    "notes": [
        "The 3% Scale stake is Forbes's estimate, not a disclosed figure.",
        "Passes has not disclosed revenue or a valuation.",
    ],
    "quickFacts": [
        {"label": "Net worth", "value": "$1.5B (Forbes, December 3, 2026)", "sourceId": "lucy-guo-forbes"},
        {"label": "Age", "value": "32 (born October 14, 1994)", "sourceId": "guo-wiki"},
        {"label": "Current role", "value": "Founder and CEO of Passes (since 2022)", "sourceId": "passes-guo-bio"},
        {"label": "Main asset", "value": "About 3% of Scale AI, per Forbes", "sourceId": "lucy-guo-forbes"},
        {"label": "Scale AI valuation", "value": "More than $29B (Meta deal, June 2025)", "sourceId": "scale-meta"},
        {"label": "Venture firm", "value": "Backend Capital (2019)", "sourceId": "guo-wiki"},
        {"label": "Education", "value": "Carnegie Mellon, left as a Thiel Fellow", "sourceId": "guo-wiki"},
        {"label": "Residence", "value": "Los Angeles", "sourceId": "lucy-guo-forbes"},
    ],
    "faq": [
        {"question": "What is Lucy Guo's net worth?", "answer": "Forbes estimates it at $1.5 billion on December 3, 2026, mostly from the roughly 3% of Scale AI she still owns.", "sourceId": "lucy-guo-forbes"},
        {"question": "Who is Lucy Guo?", "answer": "She is the cofounder of Scale AI, which she left in 2018, and the founder and CEO of Passes, a creator monetization platform. She also runs the venture firm Backend Capital.", "sourceId": "guo-wiki"},
        {"question": "How old is Lucy Guo?", "answer": "She is 32. She was born on October 14, 1994 in California.", "sourceId": "guo-wiki"},
        {"question": "How did Lucy Guo become a billionaire?", "answer": "She kept her Scale AI shares after leaving the company. When Meta agreed to invest about $14.3 billion in Scale in 2025, valuing it at more than $29 billion, Forbes counted her stake as making her a billionaire.", "sourceId": "scale-meta"},
        {"question": "Is Lucy Guo still the youngest self-made woman billionaire?", "answer": "No. Forbes gave her the title in April 2025, ahead of Taylor Swift. Kalshi cofounder Luana Lopes Lara overtook her in late 2025.", "sourceId": "guo-forbes-2025"},
        {"question": "What is Passes?", "answer": "Passes is a platform, founded by Guo in 2022, where creators sell subscriptions, messages and content to fans, similar to OnlyFans and Patreon.", "sourceId": "passes-guo-bio"},
    ],
}

UPDATES = {"daniela-amodei": daniela, "greg-brockman": brockman, "ali-ghodsi": ghodsi, "lucy-guo": guo}

data = json.load(open(PROFILES))
for sid, (title, url, typ, date) in new_sources.items():
    data["sources"][sid] = {"id": sid, "title": title, "url": url, "type": typ, "date": date, "accessed": CHECKED}
for fid in ["daniela-amodei-forbes", "greg-brockman-forbes", "ali-ghodsi-forbes", "lucy-guo-forbes"]:
    data["sources"][fid]["date"] = CHECKED
    data["sources"][fid]["accessed"] = CHECKED
for p in data["leaders"]:
    u = UPDATES.get(p["slug"])
    if not u:
        continue
    p.update(u)
    p["checked"] = CHECKED
    basis = p["editorialReview"]["questionsBasis"]
    if "December 3, 2026" not in basis:
        p["editorialReview"]["questionsBasis"] = basis + REVIEW_NOTE
open(PROFILES, "w").write(json.dumps(data, indent=2, ensure_ascii=True) + "\n")

hist = json.load(open(HISTORY))
hist["checked"] = CHECKED
hist["sources"]["wealth-daniela-bloomberg-nov2026"] = {
    "id": "wealth-daniela-bloomberg-nov2026",
    "title": "Fortune, citing Bloomberg: Daniela Amodei at $24 billion after the Anthropic IPO",
    "url": "https://fortune.com/2026/11/20/daniela-amodei-anthropic-ipo-richest-woman-billionaire-safety/",
    "date": "2026-11-20",
    "type": "Historical wealth estimate",
    "accessed": CHECKED,
}
obs = hist["profiles"]["daniela-amodei"]["observations"]
if not any(o["date"] == "2026-11-20" for o in obs):
    obs.append({"date": "2026-11-20", "value": 24, "display": "$24B", "sourceId": "wealth-daniela-bloomberg-nov2026", "basis": "Bloomberg Billionaires Index estimate, as reported by Fortune", "dateBasis": "Report publication", "note": "The day after the IPO; a different estimator from Forbes."})
hist["profiles"]["daniela-amodei"]["summary"] = "The [2025 Forbes list](https://www.forbes.com.au/news/billionaires/meet-the-2025-ai-boom-billionaires/) estimated $1.2 billion and the [June 2026 ranking](https://www.forbes.com/sites/gracechung/2026/06/03/forbes-ranking-of-americas-richest-self-made-women-2026/) $15.5 billion. After the November 19, 2026 IPO, Bloomberg put her at $24 billion [as reported by Fortune](https://fortune.com/2026/11/20/daniela-amodei-anthropic-ipo-richest-woman-billionaire-safety/) and Forbes at $28.6 billion on December 3. Her stake now has a daily market price."
open(HISTORY, "w").write(json.dumps(hist, indent=2, ensure_ascii=True) + "\n")
print("ok")
