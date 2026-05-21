import type { BoardReport } from "../domain/types";

interface BoardRoomPanelProps {
  report?: BoardReport;
}

export function BoardRoomPanel({ report }: BoardRoomPanelProps) {
  return (
    <section className="panel-section" aria-label="Board Room report">
      <h2>Board Room</h2>
      {report ? (
        <>
          <h3>{report.headline}</h3>
          <h3>Opportunities</h3>
          <ul>
            {report.opportunities.map((opportunity) => (
              <li key={opportunity}>{opportunity}</li>
            ))}
          </ul>
          <h3>Agent Updates</h3>
          <ul>
            {report.agentUpdates.map((update) => (
              <li key={update.agentId}>
                <strong>{update.agentName}:</strong> {update.update}
              </li>
            ))}
          </ul>
          <h3>Decisions Needed</h3>
          <ul>
            {report.decisionsNeeded.map((decision) => (
              <li key={decision}>{decision}</li>
            ))}
          </ul>
          <h3>Safety Blockers</h3>
          <ul>
            {report.blockers.map((blocker) => (
              <li key={blocker}>{blocker}</li>
            ))}
          </ul>
          <h3>Next Actions</h3>
          <ul>
            {report.nextActions.map((action) => (
              <li key={action}>{action}</li>
            ))}
          </ul>
        </>
      ) : (
        <p>No Board Room report yet. Run a cycle to generate the first update.</p>
      )}
    </section>
  );
}
