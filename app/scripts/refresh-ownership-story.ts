import { getPayload } from "payload";
import config from "../src/payload.config";
import { createHash } from "node:crypto";
import { ownershipFiles } from "../src/lib/ownership-files";
import { ownershipPath } from "../src/lib/ownership-contract";
import {
  validatePublishedResearch,
  type PublishedResearch,
} from "../src/lib/published-research";

// Rewrites one published ownership investigation in the live CMS from its
// reviewed file in ownership-investigations.json after the owner's explicit
// approval: same story, path and first publication date, new research
// content and Updated date. The earlier content stays in the story's version
// history. In the isolated Preview it updates the saved review record
// (ownership-file:<path>) instead, which Preview renders in place of the
// repository file. Dry-run unless --apply. Usage: --slug cohere [--apply]
const preview =
  process.env.APP_ENV === "preview" &&
  process.env.VERCEL_ENV === "preview" &&
  process.env.NEON_PROJECT_ID === "calm-meadow-38652801";
if (
  !preview &&
  (process.env.APP_ENV !== "production" ||
    process.env.VERCEL_ENV !== "production" ||
    process.env.NEON_PROJECT_ID !== "rough-wave-60456912")
)
  throw Error(
    "Expected the isolated Preview, or explicitly selected Production",
  );
const slug = process.argv[process.argv.indexOf("--slug") + 1];
const file = ownershipFiles.find((p) => p.slug === slug);
if (!process.argv.includes("--slug") || !file)
  throw Error("Unknown ownership investigation " + slug);
const path = ownershipPath(file);
const reviewHash = createHash("sha256")
  .update(JSON.stringify(file))
  .digest("hex");
const research = {
  type: "ownership",
  content: file,
  reviewHash,
} as PublishedResearch;
validatePublishedResearch(research, path, "ownership");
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
  if (preview) {
    const record = (
      await payload.find({
        collection: "claim-evidence",
        where: { key: { equals: "ownership-file:" + path } },
        depth: 0,
        limit: 1,
      })
    ).docs[0];
    console.log(
      JSON.stringify({
        mode: apply ? "apply" : "dry-run",
        path,
        preview: record ? "update" : "none",
      }),
    );
    if (apply && record && user)
      await payload.update({
        collection: "claim-evidence",
        id: record.id,
        user,
        overrideAccess: false,
        data: { data: { ...(record.data as object), file } },
      });
    process.exit(0);
  }
  const story = (
    await payload.find({
      collection: "stories",
      where: { path: { equals: path } },
      depth: 0,
      limit: 1,
      draft: true,
    })
  ).docs[0];
  if (!user || !story?.publishedResearch)
    throw Error("No published ownership story at " + path);
  const current = story.publishedResearch as PublishedResearch;
  const action = current.reviewHash === reviewHash ? "unchanged" : "update";
  console.log(
    JSON.stringify({
      mode: apply ? "apply" : "dry-run",
      path,
      id: story.id,
      action,
    }),
  );
  if (apply && action === "update") {
    const result = await payload.update({
      collection: "stories",
      id: story.id,
      user,
      overrideAccess: false,
      data: {
        title: file.title,
        dek: file.dek,
        seo: { ...story.seo, ...file.seo },
        publishedResearch: research,
        modifiedAt: new Date(file.updated + "T12:00:00Z").toISOString(),
        _status: "published",
      },
    });
    console.log(JSON.stringify({ stored: result.id, path: result.path }));
  }
} finally {
  await payload.destroy();
}
process.exit(0);
