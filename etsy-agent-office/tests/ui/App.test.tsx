import "@testing-library/jest-dom/vitest";
import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { App } from "../../src/App";

describe("App", () => {
  it("runs a cycle and shows board room and export queue output", async () => {
    render(<App />);

    expect(screen.getByTestId("office-canvas")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Start auto-run" })).toBeInTheDocument();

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

    fireEvent.click(screen.getByRole("button", { name: "Run cycle" }));

    expect(await screen.findByText("No new export packages need review right now.")).toBeInTheDocument();
    expect(screen.queryByRole("article", { name: /Export package: Retro Pickleball Club Shirt/i })).not.toBeInTheDocument();
  });
});
