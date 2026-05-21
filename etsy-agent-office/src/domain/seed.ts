import type { Agent, Department, OfficeSnapshot, Room } from "./types";

export const rooms: Room[] = [
  { id: "ceo-office", name: "CEO Office", x: 36, y: 36, width: 220, height: 160, color: 0xd8cbb2 },
  { id: "board-room", name: "Board Room", x: 288, y: 36, width: 320, height: 160, color: 0xcad8c1 },
  { id: "etsy-dept", name: "Etsy Department", x: 36, y: 232, width: 380, height: 260, color: 0xd7e2ea },
  { id: "export-center", name: "Export Center", x: 448, y: 232, width: 220, height: 260, color: 0xead7cf },
  { id: "systems-room", name: "Systems Room", x: 700, y: 36, width: 220, height: 456, color: 0xd8d4e8 }
];

export const departments: Department[] = [
  { id: "executive", name: "Executive", roomId: "ceo-office" },
  { id: "board", name: "Board Room", roomId: "board-room" },
  { id: "etsy", name: "Etsy Department", roomId: "etsy-dept" },
  { id: "exports", name: "Export Center", roomId: "export-center" },
  { id: "systems", name: "Systems", roomId: "systems-room" }
];

export const agents: Agent[] = [
  { id: "agent-ceo", name: "CEO Agent", role: "ceo", departmentId: "executive", roomId: "ceo-office", status: "idle", currentTask: "Waiting for the next Board Room cycle.", x: 136, y: 116 },
  { id: "agent-scout", name: "Market Scout", role: "market_scout", departmentId: "etsy", roomId: "etsy-dept", status: "idle", currentTask: "Monitoring Etsy opportunity spaces.", x: 104, y: 312 },
  { id: "agent-analyst", name: "Opportunity Analyst", role: "opportunity_analyst", departmentId: "etsy", roomId: "etsy-dept", status: "idle", currentTask: "Ready to score new ideas.", x: 208, y: 312 },
  { id: "agent-creative", name: "Creative Director", role: "creative_director", departmentId: "etsy", roomId: "etsy-dept", status: "idle", currentTask: "Ready to turn research into concepts.", x: 312, y: 312 },
  { id: "agent-writer", name: "Listing Writer", role: "listing_writer", departmentId: "etsy", roomId: "etsy-dept", status: "idle", currentTask: "Ready to draft listing copy.", x: 104, y: 414 },
  { id: "agent-compliance", name: "Compliance Reviewer", role: "compliance_reviewer", departmentId: "etsy", roomId: "etsy-dept", status: "idle", currentTask: "Watching for marketplace and IP risk.", x: 208, y: 414 },
  { id: "agent-export", name: "Export Manager", role: "export_manager", departmentId: "exports", roomId: "export-center", status: "idle", currentTask: "Ready to package reviewable listings.", x: 558, y: 362 }
];

export function createInitialSnapshot(): OfficeSnapshot {
  return {
    rooms: rooms.map((room) => ({ ...room })),
    departments: departments.map((department) => ({ ...department })),
    agents: agents.map((agent) => ({ ...agent })),
    ideas: [],
    scores: [],
    drafts: [],
    exports: [],
    memory: []
  };
}
