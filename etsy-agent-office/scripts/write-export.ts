import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { runSyntheticEtsyCycle } from "../src/domain/cycles";
import { buildExportManifest, buildListingJson } from "../src/domain/exports";
import { createInitialSnapshot } from "../src/domain/seed";

const snapshot = runSyntheticEtsyCycle(createInitialSnapshot(), new Date());
const root = join(process.cwd(), "exports");

await mkdir(root, { recursive: true });

for (const pkg of snapshot.exports) {
  const folder = join(root, pkg.folderName);
  await mkdir(folder, { recursive: true });
  await writeFile(join(folder, "manifest.md"), buildExportManifest(pkg), "utf8");
  await writeFile(join(folder, "listing.json"), buildListingJson(pkg), "utf8");
}

console.log(`Wrote ${snapshot.exports.length} export package(s) to ${root}`);
