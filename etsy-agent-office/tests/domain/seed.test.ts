import { describe, expect, it } from "vitest";
import { createInitialSnapshot } from "../../src/domain/seed";

describe("createInitialSnapshot", () => {
  it("does not share mutable room, department, or agent arrays and objects", () => {
    const first = createInitialSnapshot();
    const second = createInitialSnapshot();

    expect(first.rooms).not.toBe(second.rooms);
    expect(first.departments).not.toBe(second.departments);
    expect(first.agents).not.toBe(second.agents);
    expect(first.rooms[0]).not.toBe(second.rooms[0]);
    expect(first.departments[0]).not.toBe(second.departments[0]);
    expect(first.agents[0]).not.toBe(second.agents[0]);

    first.rooms[0].name = "Changed Room";
    first.departments[0].name = "Changed Department";
    first.agents[0].currentTask = "Changed Task";
    first.rooms.push({ ...first.rooms[0], id: "extra-room" });
    first.departments.push({ ...first.departments[0], id: "extra-department" });
    first.agents.push({ ...first.agents[0], id: "extra-agent" });

    expect(second.rooms[0].name).toBe("CEO Office");
    expect(second.departments[0].name).toBe("Executive");
    expect(second.agents[0].currentTask).toBe("Waiting for the next Board Room cycle.");
    expect(second.rooms).toHaveLength(5);
    expect(second.departments).toHaveLength(5);
    expect(second.agents).toHaveLength(7);
  });
});
