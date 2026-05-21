import { createMemoryRepository } from "../src/data/repository";
import { createInitialSnapshot } from "../src/domain/seed";
import { runCycle } from "../src/workers/runCycle";

const repository = createMemoryRepository(createInitialSnapshot());
const snapshot = await runCycle(repository);

console.log(
  JSON.stringify(
    {
      cycle: snapshot.latestCycle,
      report: snapshot.latestReport,
      exportCount: snapshot.exports.length
    },
    null,
    2
  )
);
