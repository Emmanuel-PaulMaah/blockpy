import { beforeEach, describe, expect, it } from "vitest";

import type {
  BlocklyBlockLike,
  BlocklyWorkspaceLike,
} from "./blockly/compile-workspace";
import { firstDeliveryExercise } from "./content/exercises/first-delivery";
import { useExerciseRuntime } from "./runtime-store";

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

beforeEach(() => {
  useExerciseRuntime.getState().selectExercise(firstDeliveryExercise);
});

describe("useExerciseRuntime", () => {
  it("starts with a clean exercise state", () => {
    const state = useExerciseRuntime.getState();

    expect(state.exercise.id).toBe(firstDeliveryExercise.id);

    expect(state.phase).toBe("idle");
    expect(state.events).toEqual([]);
    expect(state.result).toBeNull();
    expect(state.worldState.status).toBe("idle");
  });

  it("runs a successful Blockly workspace", () => {
    const result = useExerciseRuntime
      .getState()
      .runWorkspace(createSuccessfulWorkspace());

    const state = useExerciseRuntime.getState();

    expect(result.status).toBe("success");
    expect(state.phase).toBe("completed");

    expect(state.pythonCode).toBe(
      ["move_forward()", "move_forward()", "deliver()"].join("\n"),
    );

    expect(state.pseudocode).toBe(
      ["1. Move forward", "2. Move forward", "3. Deliver package"].join("\n"),
    );

    expect(state.events).toHaveLength(5);
    expect(state.validation?.passed).toBe(true);
    expect(state.worldState.status).toBe("success");
  });

  it("stores compile failures", () => {
    const result = useExerciseRuntime
      .getState()
      .runWorkspace(createWorkspace([], []));

    const state = useExerciseRuntime.getState();

    expect(result.status).toBe("compile-failed");
    expect(state.phase).toBe("failed");
    expect(state.events).toEqual([]);
    expect(state.result?.feedback[0].code).toBe("EMPTY_WORKSPACE");
  });

  it("steps through runtime source mappings", () => {
    useExerciseRuntime.getState().runWorkspace(createSuccessfulWorkspace());

    useExerciseRuntime.getState().stepForward();

    let state = useExerciseRuntime.getState();

    expect(state.activeEventIndex).toBe(0);
    expect(state.activeBlockId).toBeNull();
    expect(state.activePythonLine).toBeNull();

    useExerciseRuntime.getState().stepForward();

    state = useExerciseRuntime.getState();

    expect(state.activeEventIndex).toBe(1);
    expect(state.activeBlockId).toBe("move-one");
    expect(state.activePythonLine).toBe(1);

    useExerciseRuntime.getState().stepForward();

    state = useExerciseRuntime.getState();

    expect(state.activeEventIndex).toBe(2);
    expect(state.activeBlockId).toBe("move-two");
    expect(state.activePythonLine).toBe(2);
  });

  it("prevents stepping outside event boundaries", () => {
    useExerciseRuntime.getState().runWorkspace(createSuccessfulWorkspace());

    useExerciseRuntime.getState().setActiveEvent(999);

    expect(useExerciseRuntime.getState().activeEventIndex).toBe(4);

    useExerciseRuntime.getState().setActiveEvent(-999);

    expect(useExerciseRuntime.getState().activeEventIndex).toBe(0);
  });

  it("resets execution but keeps generated code", () => {
    useExerciseRuntime.getState().runWorkspace(createSuccessfulWorkspace());

    useExerciseRuntime.getState().resetRun();

    const state = useExerciseRuntime.getState();

    expect(state.phase).toBe("idle");
    expect(state.result).toBeNull();
    expect(state.events).toEqual([]);
    expect(state.validation).toBeNull();
    expect(state.worldState.status).toBe("idle");

    expect(state.pythonCode).toContain("move_forward()");
    expect(state.pseudocode).toContain("Move forward");
  });
});

it("replays the visible world when stepping", () => {
  useExerciseRuntime.getState().runWorkspace(createSuccessfulWorkspace());

  useExerciseRuntime.getState().setActiveEvent(1);

  expect(
    useExerciseRuntime.getState().worldState.entities.robot.position,
  ).toEqual({
    x: 1,
    y: 1,
  });

  useExerciseRuntime.getState().setActiveEvent(2);

  expect(
    useExerciseRuntime.getState().worldState.entities.robot.position,
  ).toEqual({
    x: 2,
    y: 1,
  });

  useExerciseRuntime.getState().stepBackward();

  expect(
    useExerciseRuntime.getState().worldState.entities.robot.position,
  ).toEqual({
    x: 1,
    y: 1,
  });
});
