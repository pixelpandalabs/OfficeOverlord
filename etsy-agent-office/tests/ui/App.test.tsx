import "@testing-library/jest-dom/vitest";
import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { App } from "../../src/App";
import type { OfficeRepository } from "../../src/data/repository";
import { createMemoryRepository } from "../../src/data/repository";
import type { OfficeRepositorySelection } from "../../src/data/persistence";
import { createInitialSnapshot } from "../../src/domain/seed";
import type { OfficeSnapshot } from "../../src/domain/types";

function selection(repository: OfficeRepository, label: string): OfficeRepositorySelection {
  return {
    repository,
    kind: label.toLowerCase() as OfficeRepositorySelection["kind"],
    label
  };
}

function snapshotWithMemory(text: string): OfficeSnapshot {
  const snapshot = createInitialSnapshot();
  snapshot.memory.push({
    id: "memory-seeded-preference",
    sourceId: "test-seed",
    kind: "preference",
    text,
    createdAt: "2026-05-21T00:00:00.000Z"
  });
  return snapshot;
}

describe("App", () => {
  it("loads an existing repository snapshot before running work", async () => {
    const repository = createMemoryRepository(snapshotWithMemory("Prefer clean hobby niches."));

    render(<App repositorySelection={selection(repository, "Supabase")} />);

    expect(screen.getByText("Loading saved office state...")).toBeInTheDocument();
    expect(await screen.findByText("Persistence: Supabase")).toBeInTheDocument();
    expect(await screen.findByText("Memory items: 1")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Run cycle" })).toBeEnabled();
  });

  it("shows setup warnings while keeping the fallback repository usable", async () => {
    const setupError = "Supabase persistence needs VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY.";
    const repositorySelection = {
      ...selection(createMemoryRepository(createInitialSnapshot()), "Memory"),
      setupError
    };

    render(<App repositorySelection={repositorySelection} />);

    expect(await screen.findByText("Persistence: Memory")).toBeInTheDocument();
    expect(await screen.findByRole("alert")).toHaveTextContent(setupError);
    expect(screen.getByRole("button", { name: "Run cycle" })).toBeEnabled();
  });

  it("shows an error when repository save fails during a manual cycle", async () => {
    const repository: OfficeRepository = {
      async loadSnapshot() {
        return createInitialSnapshot();
      },
      async saveSnapshot() {
        throw new Error("Supabase save failed.");
      }
    };

    render(<App repositorySelection={selection(repository, "Supabase")} />);

    expect(await screen.findByText("Persistence: Supabase")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Run cycle" }));

    expect(await screen.findByRole("alert")).toHaveTextContent("Supabase save failed.");
    expect(screen.queryByText(/Etsy sandbox cycle ready for Board review/i)).not.toBeInTheDocument();
  });

  it("runs a cycle and shows board room and export queue output", async () => {
    render(<App />);

    expect(screen.getByTestId("office-canvas")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Start auto-run" })).toBeInTheDocument();
    expect(await screen.findByRole("heading", { name: "Production" })).toBeInTheDocument();
    expect(screen.getByText("No approved packages are ready for export yet.")).toBeInTheDocument();

    expect(await screen.findByText("Persistence: Local")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Run cycle" }));

    expect(await screen.findByText(/Etsy sandbox cycle ready for Board review/i)).toBeInTheDocument();
    expect(await screen.findByText(/Manual upload required/i)).toBeInTheDocument();
    expect(await screen.findByText(/Generate final artwork and mockups only after Board approval/i)).toBeInTheDocument();
    const exportCard = screen.getByRole("article", { name: /Export package: Retro Pickleball Club Shirt/i });

    expect(within(exportCard).getByRole("heading", { name: "Retro Pickleball Club Shirt" })).toBeInTheDocument();
    fireEvent.change(within(exportCard).getByLabelText(/Review note for Retro Pickleball Club Shirt/i), {
      target: { value: "This clean hobby niche is a good direction." }
    });
    fireEvent.click(within(exportCard).getByRole("button", { name: /Approve Retro Pickleball Club Shirt/i }));

    expect(await screen.findByRole("heading", { name: "Reviewed Packages" })).toBeInTheDocument();
    expect(screen.getByRole("article", { name: /Reviewed package: Retro Pickleball Club Shirt/i })).toBeInTheDocument();
    expect(screen.queryByRole("article", { name: /Export package: Retro Pickleball Club Shirt/i })).not.toBeInTheDocument();
    expect(await screen.findByText("Memory items: 1")).toBeInTheDocument();
    expect(screen.getByText("1 approved package ready.")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Export Approved Packages" }));
    expect(await screen.findByRole("article", { name: "Production export: Retro Pickleball Club Shirt" })).toBeInTheDocument();
    expect(screen.getByLabelText("manifest.md for Retro Pickleball Club Shirt")).toHaveDisplayValue(
      /# Retro Pickleball Club Shirt/
    );
    expect(screen.getByLabelText("listing.json for Retro Pickleball Club Shirt")).toHaveDisplayValue(
      /"status": "approved"/
    );

    fireEvent.click(screen.getByRole("button", { name: "Run cycle" }));

    expect(await screen.findByText("No new export packages need review right now.")).toBeInTheDocument();
    expect(screen.queryByRole("article", { name: /Export package: Retro Pickleball Club Shirt/i })).not.toBeInTheDocument();
  });
});
