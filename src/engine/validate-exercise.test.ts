import { describe, expect, it } from "vitest";

import { firstDeliveryExercise } from "../content/exercises/first-delivery";
import type { ExerciseDefinition, RuntimeEvent } from "../content/types";
import { createInitialWorldState } from "./create-world-state";
import { replayWorldEvents } from "./reduce-world-event";
import { validateExercise, type ValidationContext } from "./validate-exercise";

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

function createSuccessfulEvents(): RuntimeEvent[] {
  return [
    createEvent(1, "run.started"),

    createEvent(2, "robot.moved", {
      robotId: "robot",
      destination: {
        x: 1,
        y: 1,
      },
    }),

    createEvent(3, "robot.moved", {
      robotId: "robot",
      destination: {
        x: 2,
        y: 1,
      },
    }),

    createEvent(4, "package.delivered", {
      packageId: "package-1",
      position: {
        x: 2,
        y: 1,
      },
    }),

    createEvent(5, "run.completed"),
  ];
}

function createContext(
  overrides: Partial<ValidationContext> = {},
): ValidationContext {
  const events = createSuccessfulEvents();

  const worldState = replayWorldEvents(
    createInitialWorldState(firstDeliveryExercise.world),
    events,
    firstDeliveryExercise.world,
  );

  return {
    exercise: firstDeliveryExercise,
    worldState,
    events,
    workspace: {
      blockCount: 3,
      blockTypes: {
        robot_move_forward: 2,
        robot_deliver: 1,
      },
      concepts: ["sequence"],
    },
    ...overrides,
  };
}

describe("validateExercise", () => {
  it("passes a valid solution", () => {
    const result = validateExercise(createContext());

    expect(result.passed).toBe(true);
    expect(result.primaryFeedbackKey).toBeUndefined();

    expect(result.checks.every((check) => check.passed)).toBe(true);
  });

  it("fails when objectives are incomplete", () => {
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

    const worldState = replayWorldEvents(
      createInitialWorldState(firstDeliveryExercise.world),
      events,
      firstDeliveryExercise.world,
    );

    const result = validateExercise(
      createContext({
        events,
        worldState,
      }),
    );

    expect(result.passed).toBe(false);
    expect(result.primaryFeedbackKey).toBe("feedback.complete-delivery");
  });

  it("fails when a collision event exists", () => {
    const events = [
      ...createSuccessfulEvents(),

      createEvent(6, "robot.collision", {
        robotId: "robot",
        obstacleId: "wall",
      }),
    ];

    const result = validateExercise(
      createContext({
        events,
      }),
    );

    expect(result.passed).toBe(false);
    expect(result.primaryFeedbackKey).toBe("feedback.avoid-collision");
  });

  it("fails when the runtime reports an error", () => {
    const result = validateExercise(
      createContext({
        runtimeError: {
          code: "PYTHON_RUNTIME_ERROR",
          message: "NameError: move_forwards is not defined",
        },
      }),
    );

    expect(result.passed).toBe(false);
    expect(result.primaryFeedbackKey).toBe("feedback.runtime-error");
  });

  it("fails when the action limit is exceeded", () => {
    const events = Array.from(
      {
        length: 21,
      },
      (_, index) =>
        createEvent(index + 1, "robot.moved", {
          robotId: "robot",
          destination: {
            x: 1,
            y: 1,
          },
        }),
    );

    const result = validateExercise(
      createContext({
        events,
      }),
    );

    expect(result.passed).toBe(false);
    expect(result.primaryFeedbackKey).toBe("feedback.too-many-actions");
  });

  it("supports required workspace block validators", () => {
    const exercise: ExerciseDefinition = {
      ...firstDeliveryExercise,

      validators: [
        ...firstDeliveryExercise.validators,

        {
          id: "must-use-move-block",
          required: true,
          type: "workspace.mustUseBlock",
          blockType: "robot_move_forward",
          min: 2,
          feedbackKey: "feedback.use-two-move-blocks",
        },
      ],
    };

    const result = validateExercise(
      createContext({
        exercise,

        workspace: {
          blockCount: 2,
          blockTypes: {
            robot_move_forward: 1,
            robot_deliver: 1,
          },
          concepts: ["sequence"],
        },
      }),
    );

    expect(result.passed).toBe(false);
    expect(result.primaryFeedbackKey).toBe("feedback.use-two-move-blocks");
  });

  it("allows optional validators to fail without failing the exercise", () => {
    const exercise: ExerciseDefinition = {
      ...firstDeliveryExercise,

      validators: [
        ...firstDeliveryExercise.validators,

        {
          id: "optional-block-limit",
          required: false,
          type: "workspace.maxBlocks",
          count: 2,
          feedbackKey: "feedback.try-fewer-blocks",
        },
      ],
    };

    const result = validateExercise(
      createContext({
        exercise,
      }),
    );

    expect(result.passed).toBe(true);

    expect(result.checks).toContainEqual(
      expect.objectContaining({
        validatorId: "optional-block-limit",
        required: false,
        passed: false,
      }),
    );

    expect(result.primaryFeedbackKey).toBe("feedback.try-fewer-blocks");
  });

  it("returns machine-readable validator details", () => {
    const exercise: ExerciseDefinition = {
      ...firstDeliveryExercise,

      validators: [
        {
          id: "maximum-three-blocks",
          required: true,
          type: "workspace.maxBlocks",
          count: 3,
          feedbackKey: "feedback.too-many-blocks",
        },
      ],
    };

    const result = validateExercise(
      createContext({
        exercise,

        workspace: {
          blockCount: 4,
          blockTypes: {
            robot_move_forward: 3,
            robot_deliver: 1,
          },
          concepts: ["sequence"],
        },
      }),
    );

    expect(result.checks[0]).toEqual({
      validatorId: "maximum-three-blocks",
      required: true,
      feedbackKey: "feedback.too-many-blocks",
      passed: false,
      details: {
        maximum: 3,
        actual: 4,
      },
    });
  });
});
