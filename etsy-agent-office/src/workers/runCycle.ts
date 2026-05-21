import type { OfficeRepository } from "../data/repository";
import { runSyntheticEtsyCycle } from "../domain/cycles";
import type { OfficeSnapshot } from "../domain/types";

export async function runCycle(repository: OfficeRepository): Promise<OfficeSnapshot> {
  const snapshot = await repository.loadSnapshot();
  const updated = runSyntheticEtsyCycle(snapshot);
  await repository.saveSnapshot(updated);
  return updated;
}
