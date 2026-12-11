import { RichestStatesMap } from "./RichestStatesMap";
import { RichestWomenRanking, RichestWomenShare } from "./RichestWomenRanking";

// CMS article HTML places these with <div id="vt-rl-KIND"></div>;
// LegacyContent swaps each marker for its component.
export const richListMarker =
  /<div id="vt-rl-(states-map|women-ranking|women-share)"><\/div>/;

export function RichListEmbed({ kind }: { kind: string }) {
  if (kind === "states-map") return <RichestStatesMap />;
  if (kind === "women-share") return <RichestWomenShare />;
  return <RichestWomenRanking />;
}
