import { describe, expect, it } from "vitest";

import type {
  BlocklyBlockLike,
  BlocklyWorkspaceLike,
} from "./compile-workspace";
import { compileBlocklyWorkspace } from "./compile-workspace";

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

describe("compileBlocklyWorkspace", () => {
  it("compiles a connected delivery sequence", () => {
    const deliver = createBlock("block-deliver", "robot_deliver");

    const secondMove = createBlock(
      "block-move-2",
      "robot_move_forward",
      deliver,
    );

    const firstMove = createBlock(
      "block-move-1",
      "robot_move_forward",
      secondMove,
    );

    const workspace = createWorkspace(
      [firstMove],
      [firstMove, secondMove, deliver],
    );

    const result = compileBlocklyWorkspace(workspace);

    expect(result.errors).toEqual([]);

    expect(result.commands).toEqual([
      {
        type: "move-forward",
        sourceBlockId: "block-move-1",
        sourceLine: 1,
      },
      {
        type: "move-forward",
        sourceBlockId: "block-move-2",
        sourceLine: 2,
      },
      {
        type: "deliver",
        sourceBlockId: "block-deliver",
        sourceLine: 3,
      },
    ]);

    expect(result.python).toBe(
      ["move_forward()", "move_forward()", "deliver()"].join("\n"),
    );

    expect(result.pseudocode).toBe(
      ["1. Move forward", "2. Move forward", "3. Deliver package"].join("\n"),
    );

    expect(result.metrics).toEqual({
      blockCount: 3,
      blockTypes: {
        robot_move_forward: 2,
        robot_deliver: 1,
      },
      concepts: ["sequence"],
    });
  });

  it("creates block-to-command and block-to-line mappings", () => {
    const turn = createBlock("block-turn", "robot_turn_right");

    const move = createBlock("block-move", "robot_move_forward", turn);

    const result = compileBlocklyWorkspace(
      createWorkspace([move], [move, turn]),
    );

    expect(result.sourceMap).toEqual([
      {
        blockId: "block-move",
        commandIndex: 0,
        pythonLine: 1,
        pseudocodeLine: 1,
      },
      {
        blockId: "block-turn",
        commandIndex: 1,
        pythonLine: 2,
        pseudocodeLine: 2,
      },
    ]);
  });

  it("rejects an empty workspace", () => {
    const result = compileBlocklyWorkspace(createWorkspace([], []));

    expect(result.errors).toEqual([
      {
        code: "EMPTY_WORKSPACE",
        message: "Add at least one command block before running.",
      },
    ]);
  });

  it("rejects multiple disconnected programs", () => {
    const first = createBlock("block-1", "robot_move_forward");

    const second = createBlock("block-2", "robot_deliver");

    const result = compileBlocklyWorkspace(
      createWorkspace([first, second], [first, second]),
    );

    expect(result.errors[0]).toEqual({
      code: "MULTIPLE_PROGRAMS",
      message: "Connect all command blocks into one sequence before running.",
    });
  });

  it("rejects unsupported blocks", () => {
    const unsupported = createBlock("block-print", "text_print");

    const result = compileBlocklyWorkspace(
      createWorkspace([unsupported], [unsupported]),
    );

    expect(result.errors).toEqual([
      {
        code: "UNSUPPORTED_BLOCK",
        message: 'Block type "text_print" is not supported by this exercise.',
        blockId: "block-print",
        blockType: "text_print",
      },
    ]);
  });

  it("enforces the compile command limit", () => {
    const third = createBlock("block-3", "robot_deliver");

    const second = createBlock("block-2", "robot_move_forward", third);

    const first = createBlock("block-1", "robot_move_forward", second);

    const result = compileBlocklyWorkspace(
      createWorkspace([first], [first, second, third]),
      {
        maximumCommands: 2,
      },
    );

    expect(result.commands).toHaveLength(2);

    expect(result.errors).toEqual([
      {
        code: "COMMAND_LIMIT_EXCEEDED",
        message: "The program exceeds the 2-command compile limit.",
        blockId: "block-3",
        blockType: "robot_deliver",
      },
    ]);
  });

  it("supports original MVP block aliases", () => {
    const deliver = createBlock("legacy-deliver", "deliver_package");

    const move = createBlock("legacy-move", "move_forward", deliver);

    const result = compileBlocklyWorkspace(
      createWorkspace([move], [move, deliver]),
    );

    expect(result.commands.map((command) => command.type)).toEqual([
      "move-forward",
      "deliver",
    ]);
  });
});
