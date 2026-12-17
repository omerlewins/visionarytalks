// Vercel build entry. Only a Preview build for a branch that sets
// PREVIEW_CMS_SYNC=1 (a branch-scoped Preview variable) touches the isolated
// Preview database before building: pending migrations, then the reviewed
// Preview content import (PREVIEW_CMS_BATCH, default kd10-2026-10). A
// Production build imports approved articles only when PRODUCTION_CMS_IMPORT
// names a known batch, and only after the build succeeds;
// PRODUCTION_LEADER_REFRESH=<slug> likewise rewrites one approved leader
// profile story, and PRODUCTION_OWNERSHIP_REFRESH=<slug> one approved
// ownership investigation. PRODUCTION_UNPUBLISH=<path> sets one approved story back
// to draft. Every other build only builds.
import { execSync } from "node:child_process";
const run = (command, env = {}) =>
  execSync(command, { stdio: "inherit", env: { ...process.env, ...env } });
if (
  process.env.PREVIEW_CMS_SYNC === "1" &&
  process.env.VERCEL_ENV === "preview" &&
  process.env.APP_ENV === "preview" &&
  process.env.NEON_PROJECT_ID === "calm-meadow-38652801"
) {
  // Migrations use the direct connection, as the earlier Preview runs did.
  run("npx payload migrate", {
    DATABASE_URL: process.env.DATABASE_URL_UNPOOLED || process.env.DATABASE_URL,
  });
  run(
    "npx tsx scripts/import-kd10-preview.ts --apply --batch " +
      (process.env.PREVIEW_CMS_BATCH || "kd10-2026-10") +
      // PREVIEW_CMS_ONLY=/a/,/b/ limits the import to some of the batch.
      (process.env.PREVIEW_CMS_ONLY
        ? " --only " + process.env.PREVIEW_CMS_ONLY
        : ""),
  );
  // PREVIEW_LEADER_REFRESH may name several slugs, comma-separated.
  for (const slug of (process.env.PREVIEW_LEADER_REFRESH || "")
    .split(",")
    .filter(Boolean))
    run("npx tsx scripts/refresh-leader-story.ts --apply --slug " + slug);
  // PREVIEW_OWNERSHIP_REFRESH may name several ownership slugs.
  for (const slug of (process.env.PREVIEW_OWNERSHIP_REFRESH || "")
    .split(",")
    .filter(Boolean))
    run("npx tsx scripts/refresh-ownership-story.ts --apply --slug " + slug);
}
run("npm run build");
// PRODUCTION_CMS_IMPORT may name several allowlisted batches, comma-separated.
const approvedProductionBatches = ["kd10-2026-10", "nuuly-2026-10", "refresh-2026-10", "plan-2026-11", "networth-2026-11", "networth-2026-11b", "pr-leaders-2026-11", "networth-2026-11c", "private-2026-11", "nfl-owners-2026-12", "networth-2026-12", "albrecht-2026-12", "refresh-2026-12", "steinbrenner-2026-12", "family-links-2026-12", "pay-2026-12", "refresh-2026-12-owners", "mlb-owners-2026-12", "rich-lists-2026-12", "sports-pay-2026-12", "creators-owners-2026-12", "refresh-2026-12-decliners", "networth-2026-12b", "pay-raise-2026-12", "nfl-pay-2026-12", "refresh-2026-12-millionaires", "refresh-2026-12-networth-age", "refresh-2026-12-lost", "refresh-2026-12-lost-b", "refresh-2026-12-lost-c"];
for (const productionBatch of (process.env.PRODUCTION_CMS_IMPORT || "")
  .split(",")
  .filter((b) => approvedProductionBatches.includes(b)))
  if (
    process.env.VERCEL_ENV === "production" &&
    process.env.APP_ENV === "production" &&
    process.env.NEON_PROJECT_ID === "rough-wave-60456912"
  )
    run(
      "npx tsx scripts/import-kd10-preview.ts --production --apply --batch " +
        productionBatch +
        (/^[a-z0-9/,-]+$/.test(process.env.PRODUCTION_CMS_ONLY || "")
          ? " --only " + process.env.PRODUCTION_CMS_ONLY
          : ""),
    );
// Approved leader refreshes; PRODUCTION_LEADER_REFRESH may list several.
const approvedLeaderRefresh = [
  "leopold-aschenbrenner",
  "daniela-amodei",
  "greg-brockman",
  "ali-ghodsi",
  "lucy-guo",
];
if (
  process.env.VERCEL_ENV === "production" &&
  process.env.APP_ENV === "production" &&
  process.env.NEON_PROJECT_ID === "rough-wave-60456912"
)
  for (const slug of (process.env.PRODUCTION_LEADER_REFRESH || "")
    .split(",")
    .filter((s) => approvedLeaderRefresh.includes(s)))
    run("npx tsx scripts/refresh-leader-story.ts --apply --slug " + slug);
// Approved ownership investigation refreshes; PRODUCTION_OWNERSHIP_REFRESH
// may list several.
const approvedOwnershipRefresh = ["cohere", "canva"];
if (
  process.env.VERCEL_ENV === "production" &&
  process.env.APP_ENV === "production" &&
  process.env.NEON_PROJECT_ID === "rough-wave-60456912"
)
  for (const slug of (process.env.PRODUCTION_OWNERSHIP_REFRESH || "")
    .split(",")
    .filter((s) => approvedOwnershipRefresh.includes(s)))
    run("npx tsx scripts/refresh-ownership-story.ts --apply --slug " + slug);
if (
  ["/small-business-marketing-strategies/"].includes(process.env.PRODUCTION_UNPUBLISH) &&
  process.env.VERCEL_ENV === "production" &&
  process.env.APP_ENV === "production" &&
  process.env.NEON_PROJECT_ID === "rough-wave-60456912"
)
  run(
    "npx tsx scripts/unpublish-story.ts --production --apply --path " +
      process.env.PRODUCTION_UNPUBLISH,
  );
