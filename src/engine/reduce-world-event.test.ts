import { describe, expect, it } from "vitest";

import { firstDeliveryExercise } from "../content/exercises/first-delivery";
import type { RuntimeEvent } from "../content/types";
import { createInitialWorldState } from "./create-world-state";
import { reduceWorldEvent, replayWorldEvents } from "./reduce-world-event";

const world = firstDeliveryExercise.world;

function createEvent(
  sequence: number,
  type: RuntimeEvent["type"],
  payload: RuntimeEvent["payload"] = {},
): RuntimeEvent {
  return {
    sequence,
    timestampOffsetMs: sequence * 100,
    type,
    payload,
  };
}

describe("createInitialWorldState", () => {
  it("creates independent entity and objective state", () => {
    const state = createInitialWorldState(world);

    expect(state.status).toBe("idle");
    expect(state.tick).toBe(0);

    expect(state.entities.robot).toMatchObject({
      id: "robot",
      type: "robot",
      position: {
        x: 0,
        y: 1,
      },
      direction: "east",
    });

    expect(state.objectives["deliver-package-1"]).toEqual({
      id: "deliver-package-1",
      complete: false,
    });
  });
});

describe("reduceWorldEvent", () => {
  it("starts the run", () => {
    const initialState = createInitialWorldState(world);

    const nextState = reduceWorldEvent(
      initialState,
      createEvent(1, "run.started"),
      world,
    );

    expect(nextState.status).toBe("running");
    expect(nextState.tick).toBe(1);
    expect(initialState.status).toBe("idle");
  });

  it("moves the robot to a valid position", () => {
    const initialState = createInitialWorldState(world);

    const nextState = reduceWorldEvent(
      initialState,
      createEvent(1, "robot.moved", {
        robotId: "robot",
        destination: {
          x: 1,
          y: 1,
        },
      }),
      world,
    );

    expect(nextState.entities.robot.position).toEqual({
      x: 1,
      y: 1,
    });

    expect(initialState.entities.robot.position).toEqual({
      x: 0,
      y: 1,
    });
  });

  it("blocks movement outside the grid", () => {
    const initialState = createInitialWorldState(world);

    const nextState = reduceWorldEvent(
      initialState,
      createEvent(1, "robot.moved", {
        robotId: "robot",
        destination: {
          x: -1,
          y: 1,
        },
      }),
      world,
    );

    expect(nextState.status).toBe("failure");

    expect(nextState.entities.robot.position).toEqual({
      x: 0,
      y: 1,
    });
  });

  it("turns the robot", () => {
    const initialState = createInitialWorldState(world);

    const nextState = reduceWorldEvent(
      initialState,
      createEvent(1, "robot.turned", {
        robotId: "robot",
        direction: "south",
      }),
      world,
    );

    expect(nextState.entities.robot.direction).toBe("south");
  });

  it("marks a delivered package", () => {
    const initialState = createInitialWorldState(world);

    const nextState = reduceWorldEvent(
      initialState,
      createEvent(1, "package.delivered", {
        packageId: "package-1",
        position: {
          x: 2,
          y: 1,
        },
      }),
      world,
    );

    expect(nextState.entities["package-1"]).toMatchObject({
      delivered: true,
      position: {
        x: 2,
        y: 1,
      },
    });

    expect(nextState.objectives["deliver-package-1"].complete).toBe(true);
  });
});

describe("replayWorldEvents", () => {
  it("replays a successful delivery deterministically", () => {
    const events: RuntimeEvent[] = [
      createEvent(4, "package.delivered", {
        packageId: "package-1",
        position: {
          x: 2,
          y: 1,
        },
      }),

      createEvent(1, "run.started"),

      createEvent(3, "robot.moved", {
        robotId: "robot",
        destination: {
          x: 2,
          y: 1,
        },
      }),

      createEvent(2, "robot.moved", {
        robotId: "robot",
        destination: {
          x: 1,
          y: 1,
        },
      }),

      createEvent(5, "run.completed"),
    ];

    const firstResult = replayWorldEvents(
      createInitialWorldState(world),
      events,
      world,
    );

    const secondResult = replayWorldEvents(
      createInitialWorldState(world),
      events,
      world,
    );

    expect(firstResult).toEqual(secondResult);
    expect(firstResult.status).toBe("success");
    expect(firstResult.tick).toBe(5);

    expect(firstResult.entities.robot.position).toEqual({
      x: 2,
      y: 1,
    });

    expect(firstResult.objectives["deliver-package-1"].complete).toBe(true);
  });

  it("fails when execution completes before the objective is met", () => {
    const events: RuntimeEvent[] = [
      createEvent(1, "run.started"),

      createEvent(2, "robot.moved", {
        robotId: "robot",
        destination: {
          x: 1,
          y: 1,
        },
      }),

      createEvent(3, "run.completed"),
    ];

    const result = replayWorldEvents(
      createInitialWorldState(world),
      events,
      world,
    );

    expect(result.status).toBe("failure");

    expect(result.objectives["deliver-package-1"].complete).toBe(false);
  });
});
