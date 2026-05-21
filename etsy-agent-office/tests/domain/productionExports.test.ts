import { describe, expect, it } from "vitest";
import { runSyntheticEtsyCycle } from "../../src/domain/cycles";
import { createInitialSnapshot } from "../../src/domain/seed";
import { buildApprovedProductionExports } from "../../src/domain/productionExports";

describe("buildApprovedProductionExports", () => {
  it("returns no packages when nothing is approved", () => {
    const snapshot = runSyntheticEtsyCycle(createInitialSnapshot(), new Date("2026-05-21T12:00:00.000Z"));

    expect(buildApprovedProductionExports(snapshot)).toEqual([]);
  });

  it("builds browser export content for approved packages only", () => {
    const snapshot = runSyntheticEtsyCycle(createInitialSnapshot(), new Date("2026-05-21T12:00:00.000Z"));
    const approvedSnapshot = {
      ...snapshot,
      exports: snapshot.exports.map((pkg, index) => ({
        ...pkg,
        status: index === 0 ? ("approved" as const) : pkg.status
      }))
    };

    const productionExports = buildApprovedProductionExports(approvedSnapshot);

    expect(productionExports).toHaveLength(1);
    expect(productionExports[0].packageId).toBe(approvedSnapshot.exports[0].id);
    expect(productionExports[0].title).toBe("Retro Pickleball Club Shirt");
    expect(productionExports[0].manifest).toContain("# Retro Pickleball Club Shirt");
    expect(productionExports[0].listingJson).toContain("\"status\": \"approved\"");
    expect(productionExports[0].fileBaseName).toBe(`${approvedSnapshot.exports[0].folderName}`);
  });
});
