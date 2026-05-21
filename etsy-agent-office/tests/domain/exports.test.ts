import { describe, expect, it } from "vitest";
import { buildExportManifest, buildListingJson } from "../../src/domain/exports";
import type { ExportPackage } from "../../src/domain/types";

function createExportPackage(): ExportPackage {
  return {
    id: "export-1",
    draftId: "draft-1",
    status: "ready_for_review",
    folderName: "export-1-etsy-upload",
    listingData: {
      id: "draft-1",
      ideaId: "idea-1",
      productType: "t-shirt",
      title: "Retro Pickleball Club Shirt",
      description: "A clean court-inspired pickleball design.",
      tags: ["pickleball", "retro shirt", "sports gift"],
      priceSuggestion: 24.99,
      designPrompt: "Create clean text designs for pickleball players.",
      mockupPrompt: "Show the shirt on a neutral studio mockup.",
      complianceNotes: ["Avoid team names or league marks."],
      createdAt: "2026-05-21T09:00:00.000Z"
    },
    uploadChecklist: ["Review title and tags", "Confirm mockup image"],
    createdAt: "2026-05-21T09:30:00.000Z"
  };
}

describe("buildExportManifest", () => {
  it("serializes a manual export package manifest", () => {
    const exportPackage = createExportPackage();

    const manifest = buildExportManifest(exportPackage);

    expect(manifest).toContain("Retro Pickleball Club Shirt");
    expect(manifest).toContain("Export ID: export-1");
    expect(manifest).toContain("Draft ID: draft-1");
    expect(manifest).toContain("Status: ready_for_review");
    expect(manifest).toContain("Price suggestion: $24.99");
    expect(manifest).toContain("- Avoid team names or league marks.");
    expect(manifest).toContain("- Review title and tags");
    expect(manifest).toContain("Manual upload only after approval.");
  });
});

describe("buildListingJson", () => {
  it("serializes listing data and manual upload checklist into JSON", () => {
    const exportPackage = createExportPackage();

    const parsed = JSON.parse(buildListingJson(exportPackage));

    expect(parsed.id).toBe("export-1");
    expect(parsed.status).toBe("ready_for_review");
    expect(parsed.folderName).toBe("export-1-etsy-upload");
    expect(parsed.listing.title).toBe("Retro Pickleball Club Shirt");
    expect(parsed.uploadChecklist).toContain("Manual upload only after approval.");

    exportPackage.listingData.tags.push("changed source tag");
    exportPackage.uploadChecklist.push("changed checklist");

    expect(parsed.listing.tags).not.toContain("changed source tag");
    expect(parsed.uploadChecklist).not.toContain("changed checklist");
  });
});
