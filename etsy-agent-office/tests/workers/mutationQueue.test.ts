import { describe, expect, it } from "vitest";
import { createMutationQueue } from "../../src/workers/mutationQueue";

describe("createMutationQueue", () => {
  it("runs operations in order", async () => {
    const queue = createMutationQueue();
    const calls: string[] = [];

    const first = queue.enqueue(async () => {
      calls.push("first");
      return 1;
    });
    const second = queue.enqueue(async () => {
      calls.push("second");
      return 2;
    });

    await expect(first).resolves.toBe(1);
    await expect(second).resolves.toBe(2);
    expect(calls).toEqual(["first", "second"]);
  });

  it("continues after a failed operation", async () => {
    const queue = createMutationQueue();

    const failed = queue.enqueue(async () => {
      throw new Error("storage offline");
    });
    const recovered = queue.enqueue(async () => "recovered");

    await expect(failed).rejects.toThrow("storage offline");
    await expect(recovered).resolves.toBe("recovered");
  });
});
