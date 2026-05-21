import "@testing-library/jest-dom/vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { App } from "../../src/App";

describe("App", () => {
  it("runs a cycle and shows board room and export queue output", async () => {
    render(<App />);

    fireEvent.click(screen.getByRole("button", { name: "Run cycle" }));

    expect(await screen.findByText(/Etsy sandbox cycle ready for Board review/i)).toBeInTheDocument();
    expect(screen.getAllByText("Retro Pickleball Club Shirt")[0]).toBeInTheDocument();
    fireEvent.change(screen.getAllByLabelText(/Review note/i)[0], {
      target: { value: "This clean hobby niche is a good direction." }
    });
    fireEvent.click(screen.getAllByRole("button", { name: /Approve/i })[0]);

    expect(await screen.findByText("approved")).toBeInTheDocument();
    expect(await screen.findByText("Memory items: 1")).toBeInTheDocument();
  });
});
