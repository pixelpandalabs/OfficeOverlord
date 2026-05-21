import Phaser from "phaser";
import type { Agent, AgentStatus, OfficeSnapshot, Room } from "../domain/types";

const WORLD_WIDTH = 960;
const WORLD_HEIGHT = 540;

const STATUS_COLORS: Record<AgentStatus, number> = {
  idle: 0x6b7a70,
  researching: 0x2f80ed,
  scoring: 0x8a5cf6,
  drafting: 0xd98f25,
  reviewing_risk: 0xd94d3d,
  preparing_export: 0x2f9c6a,
  waiting_for_approval: 0xc47f17,
  blocked: 0x7a1f1f
};

interface AgentRender {
  avatar: Phaser.GameObjects.Arc;
  nameLabel: Phaser.GameObjects.Text;
  statusLabel: Phaser.GameObjects.Text;
  taskLabel: Phaser.GameObjects.Text;
}

export class OfficeScene extends Phaser.Scene {
  private snapshot?: OfficeSnapshot;
  private isReady = false;
  private roomLayer?: Phaser.GameObjects.Graphics;
  private roomLabels: Phaser.GameObjects.Text[] = [];
  private agentRenders = new Map<string, AgentRender>();

  constructor(snapshot?: OfficeSnapshot) {
    super("OfficeScene");
    this.snapshot = snapshot;
  }

  create() {
    this.cameras.main.setBackgroundColor("#dce5d3");
    this.cameras.main.setBounds(0, 0, WORLD_WIDTH, WORLD_HEIGHT);
    this.isReady = true;
    this.renderSnapshot();
  }

  updateSnapshot(snapshot: OfficeSnapshot) {
    this.snapshot = snapshot;
    if (this.isReady) {
      this.renderSnapshot();
    }
  }

  private renderSnapshot() {
    if (!this.snapshot) {
      return;
    }

    this.renderRooms(this.snapshot.rooms);
    this.renderAgents(this.snapshot.agents);
    this.markCanvasRendered(this.snapshot);
  }

  private renderRooms(rooms: Room[]) {
    this.roomLayer?.destroy();
    this.roomLabels.forEach((label) => label.destroy());
    this.roomLabels = [];
    this.roomLayer = this.add.graphics();

    rooms.forEach((room) => {
      this.roomLayer?.fillStyle(room.color, 1);
      this.roomLayer?.fillRoundedRect(room.x, room.y, room.width, room.height, 12);
      this.roomLayer?.lineStyle(3, 0x9aa991, 1);
      this.roomLayer?.strokeRoundedRect(room.x, room.y, room.width, room.height, 12);

      const label = this.add.text(room.x + 14, room.y + 12, room.name, {
        color: "#23362a",
        fontFamily: "Inter, Arial, sans-serif",
        fontSize: "16px",
        fontStyle: "700"
      }).setDepth(1);
      this.roomLabels.push(label);
    });

    this.roomLayer.setDepth(0);
  }

  private renderAgents(agents: Agent[]) {
    const activeAgentIds = new Set(agents.map((agent) => agent.id));

    this.agentRenders.forEach((render, agentId) => {
      if (!activeAgentIds.has(agentId)) {
        render.avatar.destroy();
        render.nameLabel.destroy();
        render.statusLabel.destroy();
        render.taskLabel.destroy();
        this.agentRenders.delete(agentId);
      }
    });

    agents.forEach((agent) => {
      const render = this.agentRenders.get(agent.id) ?? this.createAgentRender(agent);
      const statusColor = STATUS_COLORS[agent.status];

      render.avatar.setPosition(agent.x, agent.y);
      render.avatar.setFillStyle(statusColor, 1);
      render.avatar.setStrokeStyle(4, 0xffffff, 1);
      render.nameLabel.setText(agent.name).setPosition(agent.x - 48, agent.y + 24);
      render.statusLabel.setText(formatStatus(agent.status)).setPosition(agent.x - 48, agent.y + 42);
      render.statusLabel.setColor(`#${statusColor.toString(16).padStart(6, "0")}`);
      render.taskLabel.setText(agent.currentTask).setPosition(agent.x - 64, agent.y + 60);
    });
  }

  private createAgentRender(agent: Agent): AgentRender {
    const avatar = this.add.circle(agent.x, agent.y, 18, STATUS_COLORS[agent.status], 1).setDepth(3);
    const nameLabel = this.add.text(agent.x - 48, agent.y + 24, agent.name, {
      color: "#17201a",
      fontFamily: "Inter, Arial, sans-serif",
      fontSize: "13px",
      fontStyle: "700"
    }).setDepth(3);
    const statusLabel = this.add.text(agent.x - 48, agent.y + 42, formatStatus(agent.status), {
      color: "#6b7a70",
      fontFamily: "Inter, Arial, sans-serif",
      fontSize: "12px",
      fontStyle: "700"
    }).setDepth(3);
    const taskLabel = this.add.text(agent.x - 64, agent.y + 60, agent.currentTask, {
      color: "#4c594f",
      fixedWidth: 150,
      fontFamily: "Inter, Arial, sans-serif",
      fontSize: "10px",
      lineSpacing: 2,
      wordWrap: { width: 150 }
    }).setDepth(3);
    const render = { avatar, nameLabel, statusLabel, taskLabel };

    this.agentRenders.set(agent.id, render);
    return render;
  }

  private markCanvasRendered(snapshot: OfficeSnapshot) {
    this.game.canvas.dataset.officeRenderedCycleId = snapshot.latestCycle?.id ?? "initial";
    this.game.canvas.dataset.officeRenderedExportStatus =
      snapshot.agents.find((agent) => agent.id === "agent-export")?.status ?? "unknown";
  }
}

function formatStatus(status: AgentStatus): string {
  return status.replaceAll("_", " ");
}
