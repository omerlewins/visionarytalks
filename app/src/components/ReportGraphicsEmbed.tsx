import { ReportGraphic } from "./ReportGraphics";

// CMS article HTML places these with <div id="vt-rg-KIND"></div> on
// /who-owns-tiktok/, /who-owns-spirit-airlines/, /richest-youtubers/ and
// /richest-streamers/ (December 2026 batch creators-owners-2026-12).
// LegacyContent swaps each marker for the graphic. The marker lives here,
// not in the client module, so the server can use it.
export const reportGraphicMarker =
  /<div id="vt-rg-(tiktok-stack|tiktok-split|spirit-breakup|spirit-holders|spirit-financials|youtubers|youtube-sources|streamers|streamer-deals)"><\/div>/;

export function ReportGraphicEmbed({ kind }: { kind: string }) {
  return <ReportGraphic kind={kind} />;
}
