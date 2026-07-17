import { describe, expect, it } from "vitest";

import type {
  BlocklyBlockLike,
  BlocklyWorkspaceLike,
} from "../blockly/compile-workspace";
import { firstDeliveryExercise } from "../content/exercises/first-delivery";
import { runExercise } from "./run-exercise";

function createBlock(
  id: string,
  type: string,
  next: BlocklyBlockLike | null = null,
): BlocklyBlockLike {
  return {
    id,
    type,

    getNextBlock() {
      return next;
    },
  };
}

function createWorkspace(
  topBlocks: BlocklyBlockLike[],
  allBlocks: BlocklyBlockLike[],
): BlocklyWorkspaceLike {
  return {
    getTopBlocks() {
      return topBlocks;
    },

    getAllBlocks() {
      return allBlocks;
    },
  };
}

function createSuccessfulWorkspace(): BlocklyWorkspaceLike {
  const deliver = createBlock("deliver", "robot_deliver");

  const moveTwo = createBlock("move-two", "robot_move_forward", deliver);

  const moveOne = createBlock("move-one", "robot_move_forward", moveTwo);

  return createWorkspace([moveOne], [moveOne, moveTwo, deliver]);
}

describe("runExercise", () => {
  it("runs a valid workspace through the complete pipeline", () => {
    const result = runExercise(
      firstDeliveryExercise,
      createSuccessfulWorkspace(),
    );

    expect(result.status).toBe("success");

    expect(result.compiled.python).toBe(
      ["move_forward()", "move_forward()", "deliver()"].join("\n"),
    );

    expect(result.compiled.pseudocode).toBe(
      ["1. Move forward", "2. Move forward", "3. Deliver package"].join("\n"),
    );

    expect(result.worldState.status).toBe("success");
    expect(result.validation?.passed).toBe(true);

    expect(result.feedback).toEqual([
      {
        kind: "success",
        code: "exercise.completed",
        message: "Exercise completed successfully.",
      },
    ]);
  });

  it("returns compile feedback for an empty workspace", () => {
    const result = runExercise(firstDeliveryExercise, createWorkspace([], []));

    expect(result.status).toBe("compile-failed");
    expect(result.execution).toBeUndefined();

    expect(result.feedback).toEqual([
      {
        kind: "error",
        code: "EMPTY_WORKSPACE",
        message: "Add at least one command block before running.",
        blockId: undefined,
      },
    ]);
  });

  it("returns validation feedback for an incomplete solution", () => {
    const deliver = createBlock("deliver", "robot_deliver");

    const move = createBlock("move", "robot_move_forward", deliver);

    const result = runExercise(
      firstDeliveryExercise,
      createWorkspace([move], [move, deliver]),
    );

    expect(result.status).toBe("validation-failed");
    expect(result.validation?.passed).toBe(false);

    expect(result.feedback).toContainEqual({
      kind: "error",
      code: "feedback.complete-delivery",
      message: "The package has not reached the delivery destination yet.",
    });
  });

  it("returns execution feedback for a collision", () => {
    const secondMove = createBlock("move-two", "robot_move_forward");

    const firstMove = createBlock("move-one", "robot_move_forward", secondMove);

    const turn = createBlock("turn-left", "robot_turn_left", firstMove);

    const result = runExercise(
      firstDeliveryExercise,
      createWorkspace([turn], [turn, firstMove, secondMove]),
    );

    expect(result.status).toBe("execution-failed");

    expect(result.execution?.error?.code).toBe("COLLISION");

    expect(result.feedback).toContainEqual(
      expect.objectContaining({
        kind: "error",
        code: "COLLISION",
      }),
    );

    expect(result.feedback).toContainEqual({
      kind: "error",
      code: "feedback.avoid-collision",
      message: "The robot collided with the edge of the world or an obstacle.",
    });
  });

  it("rejects multiple disconnected block stacks", () => {
    const move = createBlock("move", "robot_move_forward");

    const deliver = createBlock("deliver", "robot_deliver");

    const result = runExercise(
      firstDeliveryExercise,
      createWorkspace([move, deliver], [move, deliver]),
    );

    expect(result.status).toBe("compile-failed");

    expect(result.feedback[0]).toEqual({
      kind: "error",
      code: "MULTIPLE_PROGRAMS",
      message: "Connect all command blocks into one sequence before running.",
      blockId: undefined,
    });
  });

  it("preserves block and Python source mappings", () => {
    const result = runExercise(
      firstDeliveryExercise,
      createSuccessfulWorkspace(),
    );

    expect(result.compiled.sourceMap).toEqual([
      {
        blockId: "move-one",
        commandIndex: 0,
        pythonLine: 1,
        pseudocodeLine: 1,
      },
      {
        blockId: "move-two",
        commandIndex: 1,
        pythonLine: 2,
        pseudocodeLine: 2,
      },
      {
        blockId: "deliver",
        commandIndex: 2,
        pythonLine: 3,
        pseudocodeLine: 3,
      },
    ]);
  });
});
