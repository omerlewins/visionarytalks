import { WorldBillionaireMap } from "./WorldBillionaireMap";
import { YoungestBillionairesRanking } from "./YoungestBillionairesRanking";
import { YoungestSelfMade } from "./YoungestSelfMade";
import "@/styles/youngest-billionaires.css";

// CMS article HTML places these with <div id="yb-map"></div> and
// <div id="yb-ranking"></div> (and <div id="yb-selfmade"></div>); LegacyContent swaps each marker for the component.
export const youngestBillionairesMarker = /<div id="yb-(map|ranking|selfmade)"><\/div>/;

export function YoungestBillionairesEmbed({ kind }: { kind: string }) {
  if (kind === "selfmade") return <YoungestSelfMade />;
  return kind === "map" ? (
    <WorldBillionaireMap />
  ) : (
    <YoungestBillionairesRanking />
  );
}
