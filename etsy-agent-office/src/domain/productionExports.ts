import { buildExportManifest, buildListingJson } from "./exports";
import type { OfficeSnapshot } from "./types";

export interface ProductionExport {
  packageId: string;
  title: string;
  fileBaseName: string;
  manifest: string;
  listingJson: string;
}

export function buildApprovedProductionExports(snapshot: OfficeSnapshot): ProductionExport[] {
  return snapshot.exports
    .filter((pkg) => pkg.status === "approved")
    .map((pkg) => ({
      packageId: pkg.id,
      title: pkg.listingData.title,
      fileBaseName: pkg.folderName,
      manifest: buildExportManifest(pkg),
      listingJson: buildListingJson(pkg)
    }));
}
