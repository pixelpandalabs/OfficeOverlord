import { describe, expect, it } from "vitest";
import { buildExportManifest } from "../../src/domain/exports";
import type { ExportPackage } from "../../src/domain/types";

describe("buildExportManifest", () => {
  it("serializes a manual export package manifest", () => {
    const exportPackage: ExportPackage = {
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

    const manifest = buildExportManifest(exportPackage);

    expect(manifest).toContain("Retro Pickleball Club Shirt");
    expect(manifest).toContain("Manual upload only after approval.");
  });
});
