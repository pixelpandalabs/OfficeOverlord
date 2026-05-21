import { expect, test } from "@playwright/test";

test("renders the office and updates it after a manual cycle", async ({ page }) => {
  await page.goto("/");

  await expect(page.getByRole("heading", { name: "Etsy Agent Office" })).toBeVisible();
  const officeCanvas = page.getByTestId("office-canvas");
  await expect(officeCanvas).toBeVisible();

  const canvases = page.locator("canvas");
  await expect(canvases).toHaveCount(1);
  await expect(officeCanvas.locator("canvas")).toHaveCount(1);
  const canvas = canvases.first();

  const canvasBox = await canvas.boundingBox();
  expect(canvasBox?.width).toBeGreaterThan(400);
  expect(canvasBox?.height).toBeGreaterThan(300);
  await expect(canvas).toHaveAttribute("data-office-rendered-cycle-id", "initial");
  await expect(canvas).toHaveAttribute("data-office-motion-state", "idle");

  await expect(page.getByText("Etsy sandbox cycle ready for Board review")).toHaveCount(0);
  await expect(page.getByRole("article", { name: /Export package:/ })).toHaveCount(0);

  await page.getByRole("button", { name: "Run cycle" }).click();

  await expect(page.getByText("Etsy sandbox cycle ready for Board review")).toBeVisible();
  await expect(page.getByRole("article", { name: /Export package:/ })).toHaveCount(2);
  await expect(canvases).toHaveCount(1);
  await expect(canvas).not.toHaveAttribute("data-office-rendered-cycle-id", "initial");
  await expect(canvas).toHaveAttribute("data-office-rendered-export-status", "waiting_for_approval");
  await expect(canvas).toHaveAttribute("data-office-motion-state", "settled");
  await expect(canvas).toHaveAttribute("data-office-label-mode", "compact");
});
