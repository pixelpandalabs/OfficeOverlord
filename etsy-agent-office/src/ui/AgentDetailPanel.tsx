import type { Agent } from "../domain/types";

interface AgentDetailPanelProps {
  agents: Agent[];
  selectedAgentId: string | null;
  onSelectAgent: (agentId: string) => void;
}

export function AgentDetailPanel({ agents, selectedAgentId, onSelectAgent }: AgentDetailPanelProps) {
  const selected = agents.find((agent) => agent.id === selectedAgentId) ?? agents[0];

  return (
    <section className="panel-section" aria-label="Agent details">
      <h2>Agents</h2>
      <div className="agent-list">
        {agents.map((agent) => (
          <button
            key={agent.id}
            className={agent.id === selected.id ? "agent-row active" : "agent-row"}
            aria-pressed={agent.id === selected.id}
            onClick={() => onSelectAgent(agent.id)}
          >
            <span>{agent.name}</span>
            <small>{agent.status.replaceAll("_", " ")}</small>
          </button>
        ))}
      </div>
      <div className="detail-block">
        <h3>{selected.name}</h3>
        <p>{selected.currentTask}</p>
      </div>
    </section>
  );
}
