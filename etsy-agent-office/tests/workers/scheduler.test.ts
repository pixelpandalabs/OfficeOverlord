import { afterEach, describe, expect, it, vi } from "vitest";
import { createInitialSnapshot } from "../../src/domain/seed";
import type { OfficeSnapshot } from "../../src/domain/types";
import { createCycleScheduler } from "../../src/workers/scheduler";

describe("createCycleScheduler", () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it("runs queued cycles on the configured interval", async () => {
    vi.useFakeTimers();
    const snapshot = createInitialSnapshot();
    const runOnce = vi.fn().mockResolvedValue(snapshot);
    const onSnapshot = vi.fn();
    const scheduler = createCycleScheduler(runOnce, 1_000, onSnapshot);

    scheduler.start();

    await vi.advanceTimersByTimeAsync(1_000);

    expect(runOnce).toHaveBeenCalledTimes(1);
    expect(onSnapshot).toHaveBeenCalledWith(snapshot);

    scheduler.stop();
  });

  it("does not overlap ticks while a cycle is still running", async () => {
    vi.useFakeTimers();
    const snapshot = createInitialSnapshot();
    let resolveCycle: (snapshot: OfficeSnapshot) => void = () => undefined;
    const runOnce = vi.fn(
      () =>
        new Promise<OfficeSnapshot>((resolve) => {
          resolveCycle = resolve;
        })
    );
    const scheduler = createCycleScheduler(runOnce, 1_000, vi.fn());

    scheduler.start();
    await vi.advanceTimersByTimeAsync(2_000);

    expect(runOnce).toHaveBeenCalledTimes(1);

    resolveCycle(snapshot);
    await Promise.resolve();
    await vi.advanceTimersByTimeAsync(1_000);

    expect(runOnce).toHaveBeenCalledTimes(2);

    scheduler.stop();
  });

  it("stops future cycles", async () => {
    vi.useFakeTimers();
    const runOnce = vi.fn().mockResolvedValue(createInitialSnapshot());
    const scheduler = createCycleScheduler(runOnce, 1_000, vi.fn());

    scheduler.start();
    scheduler.stop();
    await vi.advanceTimersByTimeAsync(1_000);

    expect(runOnce).not.toHaveBeenCalled();
  });

  it("does not publish an in-flight cycle after stop", async () => {
    vi.useFakeTimers();
    const snapshot = createInitialSnapshot();
    let resolveCycle: (snapshot: OfficeSnapshot) => void = () => undefined;
    const runOnce = vi.fn(
      () =>
        new Promise<OfficeSnapshot>((resolve) => {
          resolveCycle = resolve;
        })
    );
    const onSnapshot = vi.fn();
    const scheduler = createCycleScheduler(runOnce, 1_000, onSnapshot);

    scheduler.start();
    await vi.advanceTimersByTimeAsync(1_000);
    scheduler.stop();
    resolveCycle(snapshot);
    await Promise.resolve();

    expect(onSnapshot).not.toHaveBeenCalled();
  });
});
