import "@testing-library/jest-dom/vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import type { ProductionExport } from "../../src/domain/productionExports";
import { ProductionPanel } from "../../src/ui/ProductionPanel";

const productionExport: ProductionExport = {
  packageId: "export-1",
  title: "Retro Pickleball Club Shirt",
  fileBaseName: "cycle-1-export-1-etsy-upload",
  manifest: "# Retro Pickleball Club Shirt\n\nManual upload only.",
  listingJson: "{\n  \"status\": \"approved\"\n}"
};

describe("ProductionPanel", () => {
  it("shows an empty state when no packages are approved", () => {
    render(<ProductionPanel productionExports={[]} />);

    expect(screen.getByRole("heading", { name: "Production" })).toBeInTheDocument();
    expect(screen.getByText("No approved packages are ready for export yet.")).toBeInTheDocument();
  });

  it("shows generated export content after clicking export approved packages", () => {
    render(<ProductionPanel productionExports={[productionExport]} />);

    fireEvent.click(screen.getByRole("button", { name: "Export Approved Packages" }));

    expect(screen.getByRole("article", { name: "Production export: Retro Pickleball Club Shirt" })).toBeInTheDocument();
    expect(screen.getByLabelText("manifest.md for Retro Pickleball Club Shirt")).toHaveValue(productionExport.manifest);
    expect(screen.getByLabelText("listing.json for Retro Pickleball Club Shirt")).toHaveValue(productionExport.listingJson);
  });
});
