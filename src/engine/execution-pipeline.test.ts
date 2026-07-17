import { describe, expect, it } from "vitest";

import { firstDeliveryExercise } from "../content/exercises/first-delivery";
import type { ExerciseDefinition } from "../content/types";
import { executeCommands } from "./execute-commands";
import { validateExercise } from "./validate-exercise";

describe("executeCommands", () => {
  it("executes the valid first-delivery solution", () => {
    const result = executeCommands(firstDeliveryExercise, [
      {
        type: "move-forward",
      },
      {
        type: "move-forward",
      },
      {
        type: "deliver",
      },
    ]);

    expect(result.error).toBeUndefined();
    expect(result.finalState.status).toBe("success");

    expect(result.finalState.entities.robot.position).toEqual({
      x: 2,
      y: 1,
    });

    expect(result.finalState.objectives["deliver-package-1"].complete).toBe(
      true,
    );

    expect(result.events.map((event) => event.type)).toEqual([
      "run.started",
      "robot.moved",
      "robot.moved",
      "package.delivered",
      "run.completed",
    ]);
  });

  it("preserves source block and Python line metadata", () => {
    const result = executeCommands(firstDeliveryExercise, [
      {
        type: "move-forward",
        sourceBlockId: "block-move-1",
        sourceLine: 1,
      },
    ]);

    expect(result.events[1]).toMatchObject({
      type: "robot.moved",
      sourceBlockId: "block-move-1",
      sourceLine: 1,
    });
  });

  it("emits a collision and fails at the world boundary", () => {
    const result = executeCommands(firstDeliveryExercise, [
      {
        type: "turn-left",
      },
      {
        type: "move-forward",
      },
      {
        type: "move-forward",
      },
    ]);

    expect(result.error).toEqual({
      code: "COLLISION",
      message: "The robot cannot move to (0, -1).",
    });

    expect(result.finalState.status).toBe("failure");

    expect(
      result.events.some((event) => event.type === "robot.collision"),
    ).toBe(true);
  });

  it("fails when the command limit is exceeded", () => {
    const exercise: ExerciseDefinition = {
      ...firstDeliveryExercise,
      execution: {
        ...firstDeliveryExercise.execution,
        maximumActions: 2,
      },
    };

    const result = executeCommands(exercise, [
      {
        type: "move-forward",
      },
      {
        type: "move-forward",
      },
      {
        type: "deliver",
      },
    ]);

    expect(result.error?.code).toBe("ACTION_LIMIT_EXCEEDED");

    expect(result.finalState.status).toBe("failure");
  });

  it("turns left and right deterministically", () => {
    const result = executeCommands(firstDeliveryExercise, [
      {
        type: "turn-left",
      },
      {
        type: "turn-right",
      },
    ]);

    expect(result.finalState.entities.robot.direction).toBe("east");
  });
});

describe("execution and validation pipeline", () => {
  it("passes a valid solution through the complete pipeline", () => {
    const execution = executeCommands(firstDeliveryExercise, [
      {
        type: "move-forward",
      },
      {
        type: "move-forward",
      },
      {
        type: "deliver",
      },
    ]);

    const validation = validateExercise({
      exercise: firstDeliveryExercise,
      worldState: execution.finalState,
      events: execution.events,
      workspace: {
        blockCount: 3,
        blockTypes: {
          robot_move_forward: 2,
          robot_deliver: 1,
        },
        concepts: ["sequence"],
      },
      runtimeError: execution.error,
    });

    expect(validation.passed).toBe(true);
    expect(validation.primaryFeedbackKey).toBeUndefined();
  });

  it("returns useful feedback for an incomplete solution", () => {
    const execution = executeCommands(firstDeliveryExercise, [
      {
        type: "move-forward",
      },
      {
        type: "deliver",
      },
    ]);

    const validation = validateExercise({
      exercise: firstDeliveryExercise,
      worldState: execution.finalState,
      events: execution.events,
      workspace: {
        blockCount: 2,
        blockTypes: {
          robot_move_forward: 1,
          robot_deliver: 1,
        },
        concepts: ["sequence"],
      },
      runtimeError: execution.error,
    });

    expect(validation.passed).toBe(false);
    expect(validation.primaryFeedbackKey).toBe("feedback.complete-delivery");
  });

  it("returns collision feedback for blocked movement", () => {
    const execution = executeCommands(firstDeliveryExercise, [
      {
        type: "turn-left",
      },
      {
        type: "move-forward",
      },
      {
        type: "move-forward",
      },
    ]);

    const validation = validateExercise({
      exercise: firstDeliveryExercise,
      worldState: execution.finalState,
      events: execution.events,
      workspace: {
        blockCount: 3,
        blockTypes: {
          robot_turn_left: 1,
          robot_move_forward: 2,
        },
        concepts: ["sequence"],
      },
      runtimeError: execution.error,
    });

    expect(validation.passed).toBe(false);
    expect(validation.primaryFeedbackKey).toBe("feedback.avoid-collision");
  });
});
