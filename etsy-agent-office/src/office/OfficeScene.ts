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
  statusPill: Phaser.GameObjects.Rectangle;
  statusLabel: Phaser.GameObjects.Text;
  lastStatus: AgentStatus;
}

export class OfficeScene extends Phaser.Scene {
  private snapshot?: OfficeSnapshot;
  private isReady = false;
  private roomLayer?: Phaser.GameObjects.Graphics;
  private roomLabels: Phaser.GameObjects.Text[] = [];
  private agentRenders = new Map<string, AgentRender>();
  private activeRoomIds = new Set<string>();
  private motionGeneration = 0;
  private motionSettleTimer?: number;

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
    this.activeRoomIds = new Set(
      (this.snapshot?.agents ?? [])
        .filter((agent) => agent.status !== "idle")
        .map((agent) => agent.roomId)
    );
    this.roomLayer?.destroy();
    this.roomLabels.forEach((label) => label.destroy());
    this.roomLabels = [];
    this.roomLayer = this.add.graphics();

    rooms.forEach((room) => {
      const isActive = this.activeRoomIds.has(room.id);

      this.roomLayer?.fillStyle(room.color, 1);
      this.roomLayer?.fillRoundedRect(room.x, room.y, room.width, room.height, 12);
      this.roomLayer?.lineStyle(isActive ? 5 : 3, isActive ? 0x26f0c7 : 0x9aa991, 1);
      this.roomLayer?.strokeRoundedRect(room.x, room.y, room.width, room.height, 12);

      const label = this.add.text(room.x + 14, room.y + 12, room.name, {
        color: "#23362a",
        fontFamily: "Inter, Arial, sans-serif",
        fontSize: "14px",
        fontStyle: "700",
        fixedWidth: Math.max(80, room.width - 28),
        wordWrap: { width: Math.max(80, room.width - 28) }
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
        render.statusPill.destroy();
        render.statusLabel.destroy();
        this.agentRenders.delete(agentId);
      }
    });

    agents.forEach((agent) => {
      const render = this.agentRenders.get(agent.id) ?? this.createAgentRender(agent);
      const statusColor = STATUS_COLORS[agent.status];
      const hasMoved = Math.abs(render.avatar.x - agent.x) > 1 || Math.abs(render.avatar.y - agent.y) > 1;
      const statusChanged = render.lastStatus !== agent.status;

      render.avatar.setFillStyle(statusColor, 1);
      render.avatar.setStrokeStyle(4, 0xffffff, 1);
      render.nameLabel.setText(shortAgentName(agent.name));
      render.statusLabel.setText(formatStatus(agent.status));
      render.statusLabel.setColor(`#${statusColor.toString(16).padStart(6, "0")}`);
      render.lastStatus = agent.status;

      if (!hasMoved && !statusChanged) {
        this.positionAgentRender(render, agent.x, agent.y);
        return;
      }

      const motionGeneration = this.markMotionStarted();
      this.tweens.killTweensOf([render.avatar, render.statusPill]);
      if (hasMoved) {
        this.tweens.add({
          targets: [render.avatar],
          x: agent.x,
          y: agent.y,
          duration: 450,
          ease: "Sine.easeInOut",
          onUpdate: () => {
            this.positionAgentRender(render, render.avatar.x, render.avatar.y);
          },
          onComplete: () => {
            this.positionAgentRender(render, agent.x, agent.y);
            this.markMotionSettled(motionGeneration);
          }
        });
        return;
      }

      this.positionAgentRender(render, agent.x, agent.y);
      this.tweens.add({
        targets: [render.avatar],
        y: agent.y - 8,
        duration: 225,
        ease: "Sine.easeInOut",
        yoyo: true,
        onUpdate: () => {
          this.positionAgentRender(render, render.avatar.x, render.avatar.y);
        },
        onComplete: () => {
          this.positionAgentRender(render, agent.x, agent.y);
          this.markMotionSettled(motionGeneration);
        }
      });
    });

    if (agents.length > 0 && this.game.canvas.dataset.officeMotionState !== "moving") {
      this.game.canvas.dataset.officeMotionState = "settled";
    }
  }

  private createAgentRender(agent: Agent): AgentRender {
    const avatar = this.add.circle(agent.x, agent.y, 16, STATUS_COLORS[agent.status], 1).setDepth(3);
    const nameLabel = this.add.text(agent.x - 38, agent.y + 22, shortAgentName(agent.name), {
      color: "#17201a",
      fontFamily: "Inter, Arial, sans-serif",
      fontSize: "12px",
      fontStyle: "700",
      fixedWidth: 76,
      align: "center"
    }).setDepth(3);
    const statusPill = this.add.rectangle(agent.x, agent.y - 24, 64, 16, 0xffffff, 0.9).setDepth(2);
    const statusLabel = this.add.text(agent.x - 28, agent.y - 31, formatStatus(agent.status), {
      color: "#6b7a70",
      fontFamily: "Inter, Arial, sans-serif",
      fontSize: "9px",
      fontStyle: "700",
      fixedWidth: 56,
      align: "center"
    }).setDepth(3);
    const render = { avatar, nameLabel, statusPill, statusLabel, lastStatus: agent.status };

    this.agentRenders.set(agent.id, render);
    return render;
  }

  private positionAgentRender(render: AgentRender, x: number, y: number) {
    render.avatar.setPosition(x, y);
    render.nameLabel.setPosition(x - 38, y + 22);
    render.statusPill.setPosition(x, y - 24);
    render.statusLabel.setPosition(x - 28, y - 31);
  }

  private markMotionStarted(): number {
    const motionGeneration = this.motionGeneration + 1;
    this.motionGeneration = motionGeneration;
    this.game.canvas.dataset.officeMotionState = "moving";
    const browserWindow = this.game.canvas.ownerDocument.defaultView;
    if (browserWindow && this.motionSettleTimer !== undefined) {
      browserWindow.clearTimeout(this.motionSettleTimer);
    }
    this.motionSettleTimer = browserWindow?.setTimeout(() => this.markMotionSettled(motionGeneration), 700);
    this.time.delayedCall(650, () => this.markMotionSettled(motionGeneration));
    return motionGeneration;
  }

  private markMotionSettled(motionGeneration: number) {
    if (this.motionGeneration === motionGeneration) {
      this.game.canvas.dataset.officeMotionState = "settled";
    }
  }

  private markCanvasRendered(snapshot: OfficeSnapshot) {
    this.game.canvas.dataset.officeRenderedCycleId = snapshot.latestCycle?.id ?? "initial";
    this.game.canvas.dataset.officeRenderedExportStatus =
      snapshot.agents.find((agent) => agent.id === "agent-export")?.status ?? "unknown";
    this.game.canvas.dataset.officeLabelMode = "compact";
    if (!snapshot.latestCycle) {
      this.game.canvas.dataset.officeMotionState = "idle";
    } else {
      this.game.canvas.dataset.officeMotionState ??= "settled";
    }
  }
}

function formatStatus(status: AgentStatus): string {
  return status.replaceAll("_", " ");
}

function shortAgentName(name: string): string {
  return name.replace(" Agent", "").replace(" Reviewer", "").replace(" Director", "");
}
