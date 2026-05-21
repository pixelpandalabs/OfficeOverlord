import { useCallback, useEffect, useMemo, useState } from "react";
import { selectOfficeRepository, type OfficeRepositorySelection } from "./data/persistence";
import { decisionToMemory } from "./domain/memory";
import { buildApprovedProductionExports } from "./domain/productionExports";
import { createInitialSnapshot } from "./domain/seed";
import type { OfficeSnapshot, ReviewDecision } from "./domain/types";
import { OfficeCanvas } from "./office/OfficeCanvas";
import { AgentDetailPanel } from "./ui/AgentDetailPanel";
import { BoardRoomPanel } from "./ui/BoardRoomPanel";
import { ExportQueue } from "./ui/ExportQueue";
import { ProductionPanel } from "./ui/ProductionPanel";
import { createMutationQueue } from "./workers/mutationQueue";
import { runCycle } from "./workers/runCycle";
import { createCycleScheduler } from "./workers/scheduler";

const AUTO_RUN_INTERVAL_MS = 15 * 60 * 1000;

export interface AppProps {
  repositorySelection?: OfficeRepositorySelection;
}

export function App({ repositorySelection }: AppProps = {}) {
  const initialSnapshot = useMemo(() => createInitialSnapshot(), []);
  const selectedRepository = useMemo(
    () => repositorySelection ?? selectOfficeRepository({ initialSnapshot }),
    [initialSnapshot, repositorySelection]
  );
  const { repository } = selectedRepository;
  const [snapshot, setSnapshot] = useState<OfficeSnapshot>(initialSnapshot);
  const [selectedAgentId, setSelectedAgentId] = useState<string | null>("agent-ceo");
  const [isAutoRunning, setIsAutoRunning] = useState(false);
  const [isLoadingSnapshot, setIsLoadingSnapshot] = useState(true);
  const [operationError, setOperationError] = useState<string | null>(null);
  const mutationQueue = useMemo(() => createMutationQueue(), []);
  const productionExports = useMemo(() => buildApprovedProductionExports(snapshot), [snapshot]);

  const queueRunCycle = useCallback(() => {
    return mutationQueue.enqueue(async () => runCycle(repository));
  }, [mutationQueue, repository]);

  const handleRunCycle = useCallback(async () => {
    if (isLoadingSnapshot) {
      return;
    }

    try {
      const updated = await queueRunCycle();
      setOperationError(null);
      setSnapshot(updated);
    } catch (error) {
      setOperationError(error instanceof Error ? error.message : "Cycle failed.");
    }
  }, [isLoadingSnapshot, queueRunCycle]);

  const handleScheduledSnapshot = useCallback((updated: OfficeSnapshot) => {
    setOperationError(null);
    setSnapshot(updated);
  }, []);

  const handleScheduledError = useCallback((error: unknown) => {
    setOperationError(error instanceof Error ? error.message : "Scheduled cycle failed.");
  }, []);

  const scheduler = useMemo(
    () => createCycleScheduler(queueRunCycle, AUTO_RUN_INTERVAL_MS, handleScheduledSnapshot, handleScheduledError),
    [handleScheduledError, handleScheduledSnapshot, queueRunCycle]
  );

  useEffect(() => {
    if (isLoadingSnapshot || !isAutoRunning) {
      scheduler.stop();
      return undefined;
    }

    scheduler.start();
    return () => scheduler.stop();
  }, [isAutoRunning, isLoadingSnapshot, scheduler]);

  useEffect(() => {
    let cancelled = false;

    async function loadSavedSnapshot() {
      setIsLoadingSnapshot(true);

      try {
        const savedSnapshot = await repository.loadSnapshot();

        if (cancelled) {
          return;
        }

        setSnapshot(savedSnapshot);
        setOperationError(selectedRepository.setupError ?? null);
      } catch (error) {
        if (cancelled) {
          return;
        }

        setOperationError(error instanceof Error ? error.message : "Saved office state failed to load.");
      } finally {
        if (!cancelled) {
          setIsLoadingSnapshot(false);
        }
      }
    }

    loadSavedSnapshot();

    return () => {
      cancelled = true;
    };
  }, [repository, selectedRepository.setupError]);

  function handleToggleAutoRun() {
    if (isLoadingSnapshot) {
      return;
    }

    setIsAutoRunning((current) => !current);
  }

  async function updateExportStatus(packageId: string, status: "approved" | "rejected", note: string) {
    if (isLoadingSnapshot) {
      return;
    }

    try {
      const updated = await mutationQueue.enqueue(async () => {
        const current = await repository.loadSnapshot();
        const targetPackage = current.exports.find((pkg) => pkg.id === packageId);
        if (!targetPackage || targetPackage.status !== "ready_for_review") {
          return current;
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
          memory: [
            ...current.memory,
            decisionToMemory(decision, {
              listingTitle: targetPackage.listingData.title,
              productType: targetPackage.listingData.productType
            })
          ]
        };
        await repository.saveSnapshot(updated);
        return updated;
      });
      setOperationError(null);
      setSnapshot(updated);
    } catch (error) {
      setOperationError(error instanceof Error ? error.message : "Review update failed.");
    }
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
            <p>Persistence: {selectedRepository.label}</p>
          </div>
          <div className="header-actions">
            <button className="primary-action" onClick={handleRunCycle} disabled={isLoadingSnapshot}>
              Run cycle
            </button>
            <button className="secondary-action" onClick={handleToggleAutoRun} disabled={isLoadingSnapshot}>
              {isAutoRunning ? "Pause auto-run" : "Start auto-run"}
            </button>
          </div>
        </header>
        {isLoadingSnapshot ? <p>Loading saved office state...</p> : null}
        {operationError ? <p className="operation-error" role="alert">{operationError}</p> : null}
        <AgentDetailPanel agents={snapshot.agents} selectedAgentId={selectedAgentId} onSelectAgent={setSelectedAgentId} />
        <BoardRoomPanel report={snapshot.latestReport} />
        <p className="memory-count">Memory items: {snapshot.memory.length}</p>
        <ExportQueue
          exports={snapshot.exports}
          onApprove={(packageId, note) => updateExportStatus(packageId, "approved", note)}
          onReject={(packageId, note) => updateExportStatus(packageId, "rejected", note)}
        />
        <ProductionPanel productionExports={productionExports} />
      </aside>
    </main>
  );
}
