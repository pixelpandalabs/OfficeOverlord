import { useMemo, useRef, useState } from "react";
import { createMemoryRepository } from "./data/repository";
import { decisionToMemory } from "./domain/memory";
import { createInitialSnapshot } from "./domain/seed";
import type { OfficeSnapshot, ReviewDecision } from "./domain/types";
import { OfficeCanvas } from "./office/OfficeCanvas";
import { AgentDetailPanel } from "./ui/AgentDetailPanel";
import { BoardRoomPanel } from "./ui/BoardRoomPanel";
import { ExportQueue } from "./ui/ExportQueue";
import { runCycle } from "./workers/runCycle";

export function App() {
  const initialSnapshot = useMemo(() => createInitialSnapshot(), []);
  const repository = useMemo(() => createMemoryRepository(initialSnapshot), [initialSnapshot]);
  const [snapshot, setSnapshot] = useState<OfficeSnapshot>(initialSnapshot);
  const [selectedAgentId, setSelectedAgentId] = useState<string | null>("agent-ceo");
  const mutationQueue = useRef(Promise.resolve());

  async function handleRunCycle() {
    mutationQueue.current = mutationQueue.current.then(async () => {
      const updated = await runCycle(repository);
      setSnapshot(updated);
    });
    await mutationQueue.current;
  }

  async function updateExportStatus(packageId: string, status: "approved" | "rejected", note: string) {
    mutationQueue.current = mutationQueue.current.then(async () => {
      const current = await repository.loadSnapshot();
      const targetPackage = current.exports.find((pkg) => pkg.id === packageId);
      if (!targetPackage || targetPackage.status !== "ready_for_review") {
        setSnapshot(current);
        return;
      }

      const createdAt = new Date().toISOString();
      const decision: ReviewDecision = {
        id: `decision-${packageId}-${createdAt}`,
        exportPackageId: packageId,
        decision: status,
        note: note.trim() || "No note provided.",
        createdAt
      };
      const updated: OfficeSnapshot = {
        ...current,
        exports: current.exports.map((pkg) => (pkg.id === packageId ? { ...pkg, status } : pkg)),
        memory: [...current.memory, decisionToMemory(decision)]
      };
      await repository.saveSnapshot(updated);
      setSnapshot(updated);
    });
    await mutationQueue.current;
  }

  return (
    <main className="app-shell">
      <section className="office-stage" aria-label="Top-down office">
        <OfficeCanvas snapshot={snapshot} />
      </section>
      <aside className="ops-panel" aria-label="Operations panel">
        <header className="ops-header">
          <div>
            <h1>Etsy Agent Office</h1>
            <p>Sandbox mode. Manual export only.</p>
          </div>
          <button className="primary-action" onClick={handleRunCycle}>Run cycle</button>
        </header>
        <AgentDetailPanel agents={snapshot.agents} selectedAgentId={selectedAgentId} onSelectAgent={setSelectedAgentId} />
        <BoardRoomPanel report={snapshot.latestReport} />
        <p className="memory-count">Memory items: {snapshot.memory.length}</p>
        <ExportQueue
          exports={snapshot.exports}
          onApprove={(packageId, note) => updateExportStatus(packageId, "approved", note)}
          onReject={(packageId, note) => updateExportStatus(packageId, "rejected", note)}
        />
      </aside>
    </main>
  );
}
