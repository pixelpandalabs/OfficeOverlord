import type { ExportPackage } from "./types";

export function buildExportManifest(pkg: ExportPackage): string {
  const draft = pkg.listingData;
  return [
    `# ${draft.title}`,
    "",
    `Export ID: ${pkg.id}`,
    `Draft ID: ${pkg.draftId}`,
    `Status: ${pkg.status}`,
    `Created: ${pkg.createdAt}`,
    "",
    "## Listing",
    "",
    `Product type suggestion: ${draft.productType}`,
    `Price suggestion: $${draft.priceSuggestion.toFixed(2)}`,
    "",
    "## Description",
    "",
    draft.description,
    "",
    "## Tags",
    "",
    draft.tags.join(", "),
    "",
    "## Design Prompt",
    "",
    draft.designPrompt,
    "",
    "## Mockup Prompt",
    "",
    draft.mockupPrompt,
    "",
    "## Compliance Notes",
    "",
    ...draft.complianceNotes.map((note) => `- ${note}`),
    "",
    "## Upload Checklist",
    "",
    ...pkg.uploadChecklist.map((item) => `- ${item}`),
    "- Manual upload only after approval."
  ].join("\n");
}

export function buildListingJson(pkg: ExportPackage): string {
  return JSON.stringify(
    {
      id: pkg.id,
      status: pkg.status,
      folderName: pkg.folderName,
      listing: pkg.listingData,
      uploadChecklist: [...pkg.uploadChecklist, "Manual upload only after approval."]
    },
    null,
    2
  );
}
