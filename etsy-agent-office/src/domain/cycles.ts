import { scoreOpportunity } from "./scoring";
import type {
  Agent,
  BoardReport,
  ExportPackage,
  IdeaCandidate,
  ListingDraft,
  OfficeSnapshot,
  WorkCycle
} from "./types";

function addMinutes(date: Date, minutes: number): Date {
  return new Date(date.getTime() + minutes * 60_000);
}

function cycleIdFor(startedAt: Date): string {
  return `cycle-${startedAt.getTime()}`;
}

let lastDefaultCycleMs = -1;
let defaultCycleSequence = 0;

function createDefaultCycleStamp(): { cycleId: string; startedAt: Date } {
  const startedAt = new Date();
  const startedAtMs = startedAt.getTime();

  if (startedAtMs === lastDefaultCycleMs) {
    defaultCycleSequence += 1;
  } else {
    lastDefaultCycleMs = startedAtMs;
    defaultCycleSequence = 0;
  }

  return {
    cycleId: `${cycleIdFor(startedAt)}-${defaultCycleSequence}`,
    startedAt
  };
}

function createIdeas(cycleId: string, createdAt: string): IdeaCandidate[] {
  return [
    {
      id: `${cycleId}-idea-1`,
      cycleId,
      title: "Retro Pickleball Club Shirt",
      productType: "t-shirt",
      niche: "pickleball gifts",
      rationale: "A growing hobby niche with readable gift intent and room for original club-style artwork.",
      demandSignal: 8,
      competitionSignal: 4,
      noveltySignal: 7,
      productionEffort: 3,
      riskSignal: 2,
      createdAt
    },
    {
      id: `${cycleId}-idea-2`,
      cycleId,
      title: "Chaos Garden Planner Printable",
      productType: "digital download",
      niche: "home gardeners",
      rationale: "Seasonal planning utility with a playful angle that can be produced quickly as a printable bundle.",
      demandSignal: 7,
      competitionSignal: 4,
      noveltySignal: 8,
      productionEffort: 3,
      riskSignal: 1,
      createdAt
    },
    {
      id: `${cycleId}-idea-3`,
      cycleId,
      title: "Wizard School House Crest Mug",
      productType: "mug",
      niche: "fantasy franchise fans",
      rationale: "Strong search interest, but the concept relies on protected franchise identity and recognizable marks.",
      demandSignal: 10,
      competitionSignal: 5,
      noveltySignal: 5,
      productionEffort: 2,
      riskSignal: 9,
      createdAt
    }
  ];
}

function createDraft(idea: IdeaCandidate, createdAt: string, index: number): ListingDraft {
  const isPrintable = idea.productType === "digital download";

  return {
    id: `${idea.cycleId}-draft-${index + 1}`,
    ideaId: idea.id,
    productType: idea.productType,
    title: idea.title,
    description: isPrintable
      ? "Printable garden planning pages for tracking seed starts, planting windows, bed notes, and seasonal wins with a light, personality-forward design."
      : "Original retro sports club artwork for players, coaches, and gift buyers who want a hobby shirt without using team, league, or celebrity references.",
    tags: isPrintable
      ? ["garden planner", "printable planner", "seed tracker", "planting log", "garden journal", "digital download"]
      : ["pickleball shirt", "retro sports tee", "pickleball gift", "club shirt", "court style", "hobby tee"],
    priceSuggestion: isPrintable ? 9 : 28,
    designPrompt: isPrintable
      ? "Create a clean printable garden planner bundle with hand-drawn vegetable accents, tabular planting logs, and generous writing space."
      : "Create original retro pickleball club artwork with a paddle motif, sun-faded athletic typography, and no protected team references.",
    mockupPrompt: isPrintable
      ? "Show the printable pages on a tidy desk with seed packets, a pencil, and a neutral daylight background."
      : "Show the shirt on a neutral studio mockup with close-up detail of the original chest graphic.",
    complianceNotes: [
      "Use original artwork and copy.",
      "Avoid trademarked brands, team names, celebrity names, and protected franchise references.",
      "Manual review required before Etsy upload."
    ],
    createdAt
  };
}

function isAvoidedByMemory(idea: IdeaCandidate, snapshot: OfficeSnapshot): boolean {
  const normalizedTitle = idea.title.toLowerCase();
  return snapshot.memory.some((memory) => {
    return memory.kind === "avoidance" && memory.text.toLowerCase().includes(normalizedTitle);
  });
}

function isAlreadyExported(idea: IdeaCandidate, snapshot: OfficeSnapshot): boolean {
  const normalizedTitle = idea.title.toLowerCase();
  return snapshot.exports.some((pkg) => pkg.listingData.title.toLowerCase() === normalizedTitle);
}

function createExportPackage(draft: ListingDraft, createdAt: string, index: number): ExportPackage {
  const exportId = draft.id.replace("-draft-", "-export-");

  return {
    id: exportId,
    draftId: draft.id,
    status: "ready_for_review",
    folderName: `${exportId}-etsy-upload`,
    listingData: {
      ...draft,
      tags: [...draft.tags],
      complianceNotes: [...draft.complianceNotes]
    },
    uploadChecklist: [
      "Confirm title, description, tags, and price in Etsy listing editor.",
      "Attach final artwork, mockups, and production files from the export folder.",
      "Verify product type, personalization settings, shipping profile, and digital delivery settings.",
      `Manual upload warning: package ${index + 1} is ready for human approval and must not be auto-published.`
    ],
    createdAt
  };
}

function updateAgents(agents: Agent[], exportCount: number): Agent[] {
  const updates: Record<string, Pick<Agent, "status" | "currentTask">> = {
    "agent-ceo": {
      status: "idle",
      currentTask: "Board report ready for review."
    },
    "agent-scout": {
      status: "idle",
      currentTask: "Researched three deterministic Etsy sandbox ideas."
    },
    "agent-analyst": {
      status: "idle",
      currentTask: "Scored opportunities and filtered out high-risk concepts."
    },
    "agent-creative": {
      status: "idle",
      currentTask: "Converted advanced opportunities into original product concepts."
    },
    "agent-writer": {
      status: "idle",
      currentTask: "Drafted listing copy for advanced opportunities."
    },
    "agent-compliance": {
      status: "reviewing_risk",
      currentTask: "Flagged protected franchise risk and queued human review notes."
    },
    "agent-export": {
      status: "waiting_for_approval",
      currentTask: `${exportCount} export package${exportCount === 1 ? "" : "s"} ready for manual Etsy upload approval.`
    }
  };

  return agents.map((agent) => ({
    ...agent,
    ...(updates[agent.id] ?? {})
  }));
}

export function runSyntheticEtsyCycle(snapshot: OfficeSnapshot, startedAt?: Date): OfficeSnapshot {
  const cycleStamp = startedAt === undefined ? createDefaultCycleStamp() : { cycleId: cycleIdFor(startedAt), startedAt };
  const cycleId = cycleStamp.cycleId;
  const cycleStartedAt = cycleStamp.startedAt;
  const startedAtIso = cycleStartedAt.toISOString();
  const completedAtIso = addMinutes(cycleStartedAt, 45).toISOString();
  const ideas = createIdeas(cycleId, startedAtIso);
  const scores = ideas.map(scoreOpportunity);
  const avoidedIdeas = ideas.filter((idea) => isAvoidedByMemory(idea, snapshot));
  const existingExportIdeas = ideas.filter((idea) => isAlreadyExported(idea, snapshot));
  const advancedIdeas = ideas.filter((idea) => {
    if (isAvoidedByMemory(idea, snapshot) || isAlreadyExported(idea, snapshot)) {
      return false;
    }

    return scores.find((score) => score.ideaId === idea.id)?.recommendation === "advance";
  });
  const drafts = advancedIdeas.map((idea, index) => createDraft(idea, completedAtIso, index));
  const exports = drafts.map((draft, index) => createExportPackage(draft, completedAtIso, index));

  const cycle: WorkCycle = {
    id: cycleId,
    startedAt: startedAtIso,
    completedAt: completedAtIso,
    summary: `Etsy sandbox cycle generated ${ideas.length} ideas, advanced ${drafts.length}, and prepared ${exports.length} manual-review export packages.`
  };

  const report: BoardReport = {
    id: `${cycleId}-board-report`,
    cycleId,
    headline: "Etsy sandbox cycle ready for Board review",
    agentUpdates: [
      {
        agentId: "agent-scout",
        agentName: "Market Scout",
        update: "Found pickleball gifts, garden printables, and a protected-franchise mug risk example."
      },
      {
        agentId: "agent-analyst",
        agentName: "Opportunity Analyst",
        update: `Scored ${scores.length} ideas and advanced ${advancedIdeas.length} above the viability threshold.`
      },
      {
        agentId: "agent-compliance",
        agentName: "Compliance Reviewer",
        update: "Rejected the protected franchise mug because high IP risk overrides demand."
      },
      {
        agentId: "agent-export",
        agentName: "Export Manager",
        update: `Packaged ${exports.length} listing export set${exports.length === 1 ? "" : "s"} for manual approval.`
      },
      ...(snapshot.memory.length > 0
        ? [
            {
              agentId: "agent-ceo",
              agentName: "CEO",
              update: `Applied ${snapshot.memory.length} feedback memory item${snapshot.memory.length === 1 ? "" : "s"} while planning this cycle.`
            }
          ]
        : [])
    ],
    opportunities: advancedIdeas.map((idea) => idea.title),
    blockers: [
      "Manual upload required: exports are prepared for review only and must not auto-publish to Etsy.",
      "Protected franchise concepts should remain rejected unless replaced with fully original, non-infringing angles.",
      ...avoidedIdeas.map((idea) => `User feedback memory avoided repeat export: ${idea.title}.`),
      ...existingExportIdeas.map((idea) => `Existing export queue already covers: ${idea.title}.`)
    ],
    decisionsNeeded:
      exports.length === 0
        ? ["No new export packages need review right now."]
        : [
            `Review ${exports.length} export package${exports.length === 1 ? "" : "s"} for copy, pricing, and compliance before upload.`
          ],
    nextActions: [
      "Approve or revise each ready_for_review export package.",
      "Generate final artwork and mockups only after Board approval.",
      "Store approved cycle outputs for later dashboard display."
    ],
    createdAt: completedAtIso
  };

  return {
    ...snapshot,
    agents: updateAgents(snapshot.agents, exports.length),
    latestCycle: cycle,
    latestReport: report,
    ideas: [...snapshot.ideas, ...ideas],
    scores: [...snapshot.scores, ...scores],
    drafts: [...snapshot.drafts, ...drafts],
    exports: [...snapshot.exports, ...exports]
  };
}
