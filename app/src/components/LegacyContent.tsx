import sanitize from "sanitize-html";
import { editorialTables, ownershipOpening } from "@/migration/render";
import { extractLegacyChart, extractTableChart } from "@/migration/charts";
import { EditorialChart } from "./EditorialChart";
import {
  YoungestBillionairesEmbed,
  youngestBillionairesMarker,
} from "./YoungestBillionairesEmbed";
import { MoneyWorldMap } from "./MoneyWorldMap";
import { MiddleEastPrMap } from "./MiddleEastPrMap";
import { NflOwnersMap } from "./NflOwnersMap";
import { MlbOwnersMap } from "./MlbOwnersMap";
import { AlbrechtFamilyTree } from "./AlbrechtFamilyTree";
import { SteinbrennerFamilyTree } from "./SteinbrennerFamilyTree";
import { MoneyGraphic } from "./MoneyWorldGraphics";
import { SportsPayGraphic } from "./SportsPayGraphics";
import { PayRaiseGraphic } from "./PayRaiseGraphics";
import { NetWorthByAgeGraphic } from "./NetWorthByAgeGraphics";
import { AtcPayEmbed, atcPayMarker } from "./AtcPayEmbed";
import { RichListEmbed, richListMarker } from "./RichListEmbed";
import { ReportGraphicEmbed, reportGraphicMarker } from "./ReportGraphicsEmbed";
import { publicationText } from "@/lib/editorial-punctuation";
import { ownershipTimelines } from "@/migration/timeline";

// Article HTML places the money map with <div id="vt-money-map"></div>.
const moneyMapMarker = '<div id="vt-money-map"></div>';
function WithMoneyMap({ html }: { html: string }) {
  const [before, after] = html.split(moneyMapMarker);
  return (
    <>
      <div dangerouslySetInnerHTML={{ __html: before }} />
      {after !== undefined && (
        <>
          <MoneyWorldMap />
          <div dangerouslySetInnerHTML={{ __html: after }} />
        </>
      )}
    </>
  );
}
// /pr-agencies-in-dubai/ places its agency map with <div id="vt-pr-map"></div>.
const prMapMarker = '<div id="vt-pr-map"></div>';
// /nfl-owners/ places its owners map with <div id="vt-nfl-owners-map"></div>.
const nflMapMarker = '<div id="vt-nfl-owners-map"></div>';
// /mlb-owners/ places its owners map with <div id="vt-mlb-owners-map"></div>.
const mlbMapMarker = '<div id="vt-mlb-owners-map"></div>';
// /albrecht-family/ places its family tree with <div id="vt-albrecht-tree"></div>.
const albrechtTreeMarker = '<div id="vt-albrecht-tree"></div>';
// /steinbrenner-family/ places its family tree with <div id="vt-steinbrenner-tree"></div>.
const steinbrennerTreeMarker = '<div id="vt-steinbrenner-tree"></div>';
// /how-much-money-is-there-in-the-world/ mixes the money map with its
// interactive graphics (<div id="vt-mw-KIND"></div>).
const moneyGraphicsMarker =
  /<div id="vt-mw-(?:scale|history|breakdown|pyramid|us-wealth)"><\/div>/;
const moneyPageMarkers =
  /<div id="vt-(money-map|mw-(?:scale|history|breakdown|pyramid|us-wealth))"><\/div>/g;
// The December 2026 sports pay pages place interactive graphics with
// <div id="vt-sp-KIND"></div> (kinds handled in SportsPayGraphics).
const sportsPayMarkers =
  /<div id="vt-sp-((?:wnba|nfl|mlb|mls|leagues)[a-z-]*)"><\/div>/g;
// The 2027 military and federal pay raise pages place graphics with
// <div id="vt-payraise-KIND"></div> (kinds handled in PayRaiseGraphics).
const payRaiseMarkers =
  /<div id="vt-payraise-((?:mil|gs|history)-[a-z-]+)"><\/div>/g;
// /net-worth-by-age/ places its calculator and graphics with
// <div id="vt-nwa-KIND"></div> (kinds handled in NetWorthByAgeGraphics).
const netWorthAgeMarkers = /<div id="vt-nwa-(calculator|change|top)"><\/div>/g;
export function LegacyContent({
  html,
  ownership,
}: {
  html: string;
  ownership: boolean;
}) {
  const sanitized = sanitize(html, {
    textFilter: publicationText,
    allowedTags: sanitize.defaults.allowedTags.concat([
      "img",
      "figure",
      "figcaption",
    ]),
    allowedAttributes: {
      ...sanitize.defaults.allowedAttributes,
      "*": ["id"],
      img: ["src", "srcset", "alt", "width", "height", "loading"],
    },
  });
  const clean = ownershipTimelines(sanitized);
  const chart = extractLegacyChart(clean);
  const opening = (value: string) =>
    editorialTables(ownership ? ownershipOpening(value) : value);
  if (moneyGraphicsMarker.test(clean)) {
    // split() with one capture group alternates HTML and marker kinds.
    const parts = clean.split(moneyPageMarkers);
    return (
      <div className="legacy-content">
        {parts.map((part, i) =>
          i % 2 ? (
            part === "money-map" ? (
              <MoneyWorldMap key={i} />
            ) : (
              <MoneyGraphic key={i} kind={part.slice(3)} />
            )
          ) : (
            <div
              key={i}
              dangerouslySetInnerHTML={{
                __html: i === 0 ? opening(part) : editorialTables(part),
              }}
            />
          ),
        )}
      </div>
    );
  }
  if (/<div id="vt-sp-[a-z-]+"><\/div>/.test(clean)) {
    // split() with one capture group alternates HTML and marker kinds.
    const parts = clean.split(sportsPayMarkers);
    return (
      <div className="legacy-content">
        {parts.map((part, i) =>
          i % 2 ? (
            <SportsPayGraphic key={i} kind={part} />
          ) : (
            <div
              key={i}
              dangerouslySetInnerHTML={{
                __html: i === 0 ? opening(part) : editorialTables(part),
              }}
            />
          ),
        )}
      </div>
    );
  }
  if (/<div id="vt-nwa-(?:calculator|change|top)"><\/div>/.test(clean)) {
    const parts = clean.split(netWorthAgeMarkers);
    return (
      <div className="legacy-content">
        {parts.map((part, i) =>
          i % 2 ? (
            <NetWorthByAgeGraphic key={i} kind={part} />
          ) : (
            <div
              key={i}
              dangerouslySetInnerHTML={{
                __html: i === 0 ? opening(part) : editorialTables(part),
              }}
            />
          ),
        )}
      </div>
    );
  }
  if (/<div id="vt-payraise-(?:mil|gs|history)-[a-z-]+"><\/div>/.test(clean)) {
    const parts = clean.split(payRaiseMarkers);
    return (
      <div className="legacy-content">
        {parts.map((part, i) =>
          i % 2 ? (
            <PayRaiseGraphic key={i} kind={part} />
          ) : (
            <div
              key={i}
              dangerouslySetInnerHTML={{
                __html: i === 0 ? opening(part) : editorialTables(part),
              }}
            />
          ),
        )}
      </div>
    );
  }
  const tableChart = extractTableChart(clean);
  if (tableChart)
    return (
      <div className="legacy-content">
        <div dangerouslySetInnerHTML={{ __html: opening(tableChart.before) }} />
        <EditorialChart
          title={tableChart.config.title}
          subtitle={tableChart.config.subtitle}
          series={tableChart.series}
          scale={tableChart.config.scale}
          source="Source: the dated figures and sources in the table above."
        />
        <WithMoneyMap html={editorialTables(tableChart.after)} />
      </div>
    );
  if (reportGraphicMarker.test(clean)) {
    // split() with one capture group alternates HTML and marker kinds.
    const parts = clean.split(new RegExp(reportGraphicMarker, "g"));
    return (
      <div className="legacy-content">
        {parts.map((part, i) =>
          i % 2 ? (
            <ReportGraphicEmbed key={i} kind={part} />
          ) : (
            <div
              key={i}
              dangerouslySetInnerHTML={{
                __html: i === 0 ? opening(part) : editorialTables(part),
              }}
            />
          ),
        )}
      </div>
    );
  }
  if (atcPayMarker.test(clean)) {
    const parts = clean.split(new RegExp(atcPayMarker, "g"));
    return (
      <div className="legacy-content">
        {parts.map((part, i) =>
          i % 2 ? (
            <AtcPayEmbed key={i} kind={part} />
          ) : (
            <div
              key={i}
              dangerouslySetInnerHTML={{ __html: editorialTables(part) }}
            />
          ),
        )}
      </div>
    );
  }
  if (richListMarker.test(clean)) {
    // split() with one capture group alternates HTML and marker kinds.
    const parts = clean.split(new RegExp(richListMarker, "g"));
    return (
      <div className="legacy-content">
        {parts.map((part, i) =>
          i % 2 ? (
            <RichListEmbed key={i} kind={part} />
          ) : (
            <div
              key={i}
              dangerouslySetInnerHTML={{
                __html: i === 0 ? opening(part) : editorialTables(part),
              }}
            />
          ),
        )}
      </div>
    );
  }
  if (youngestBillionairesMarker.test(clean)) {
    // split() with one capture group alternates HTML and marker kinds.
    const parts = clean.split(new RegExp(youngestBillionairesMarker, "g"));
    return (
      <div className="legacy-content">
        {parts.map((part, i) =>
          i % 2 ? (
            <YoungestBillionairesEmbed key={i} kind={part} />
          ) : (
            <div
              key={i}
              dangerouslySetInnerHTML={{ __html: editorialTables(part) }}
            />
          ),
        )}
      </div>
    );
  }
  return (
    <div className="legacy-content">
      {chart ? (
        <>
          <div dangerouslySetInnerHTML={{ __html: opening(chart.before) }} />
          <EditorialChart
            title="Median and average net worth by age"
            subtitle="US households · USD · 2022 dollars"
            series={chart.series}
            source={chart.caption}
          >
            <p className="chart-method">
              Exact values are retained in the source table immediately above.
              The two series use the same dollar scale.
            </p>
          </EditorialChart>
          <div
            dangerouslySetInnerHTML={{ __html: editorialTables(chart.after) }}
          />
        </>
      ) : (
        <WithPrMap html={clean} opening={opening} />
      )}
    </div>
  );
}

function WithPrMap({
  html,
  opening,
}: {
  html: string;
  opening: (value: string) => string;
}) {
  const marker = [nflMapMarker, mlbMapMarker, albrechtTreeMarker, steinbrennerTreeMarker].find((m) =>
    html.includes(m),
  ) ?? prMapMarker;
  const [before, after] = html.split(marker);
  if (after === undefined)
    return <div dangerouslySetInnerHTML={{ __html: opening(html) }} />;
  return (
    <>
      <div dangerouslySetInnerHTML={{ __html: opening(before) }} />
      {marker === nflMapMarker ? (
        <NflOwnersMap />
      ) : marker === mlbMapMarker ? (
        <MlbOwnersMap />
      ) : marker === albrechtTreeMarker ? (
        <AlbrechtFamilyTree />
      ) : marker === steinbrennerTreeMarker ? (
        <SteinbrennerFamilyTree />
      ) : (
        <MiddleEastPrMap />
      )}
      <div dangerouslySetInnerHTML={{ __html: editorialTables(after) }} />
    </>
  );
}
