export type AgentStatus =
  | "idle"
  | "researching"
  | "scoring"
  | "drafting"
  | "reviewing_risk"
  | "preparing_export"
  | "waiting_for_approval"
  | "blocked";

export type AgentRole =
  | "ceo"
  | "market_scout"
  | "opportunity_analyst"
  | "creative_director"
  | "listing_writer"
  | "compliance_reviewer"
  | "export_manager";

export interface Room {
  id: string;
  name: string;
  x: number;
  y: number;
  width: number;
  height: number;
  color: number;
}

export interface Department {
  id: string;
  name: string;
  roomId: string;
}

export interface Agent {
  id: string;
  name: string;
  role: AgentRole;
  departmentId: string;
  roomId: string;
  status: AgentStatus;
  currentTask: string;
  x: number;
  y: number;
}

export interface WorkCycle {
  id: string;
  startedAt: string;
  completedAt: string;
  summary: string;
}

export interface IdeaCandidate {
  id: string;
  cycleId: string;
  title: string;
  productType: string;
  niche: string;
  rationale: string;
  demandSignal: number;
  competitionSignal: number;
  noveltySignal: number;
  productionEffort: number;
  riskSignal: number;
  createdAt: string;
}

export interface OpportunityScore {
  ideaId: string;
  total: number;
  demand: number;
  competition: number;
  novelty: number;
  effort: number;
  risk: number;
  recommendation: "advance" | "hold" | "reject";
}

export interface ListingDraft {
  id: string;
  ideaId: string;
  productType: string;
  title: string;
  description: string;
  tags: string[];
  priceSuggestion: number;
  designPrompt: string;
  mockupPrompt: string;
  complianceNotes: string[];
  createdAt: string;
}

export interface ExportPackage {
  id: string;
  draftId: string;
  status: "ready_for_review" | "approved" | "rejected";
  folderName: string;
  listingData: ListingDraft;
  uploadChecklist: string[];
  createdAt: string;
}

export interface BoardReport {
  id: string;
  cycleId: string;
  headline: string;
  agentUpdates: Array<{
    agentId: string;
    agentName: string;
    update: string;
  }>;
  opportunities: string[];
  blockers: string[];
  decisionsNeeded: string[];
  nextActions: string[];
  createdAt: string;
}

export interface ReviewDecision {
  id: string;
  exportPackageId: string;
  decision: "approved" | "rejected";
  note: string;
  createdAt: string;
}

export interface MemoryItem {
  id: string;
  sourceId: string;
  kind: "preference" | "avoidance" | "risk" | "seasonal";
  text: string;
  createdAt: string;
}

export interface OfficeSnapshot {
  rooms: Room[];
  departments: Department[];
  agents: Agent[];
  latestCycle?: WorkCycle;
  latestReport?: BoardReport;
  ideas: IdeaCandidate[];
  scores: OpportunityScore[];
  drafts: ListingDraft[];
  exports: ExportPackage[];
  memory: MemoryItem[];
}
