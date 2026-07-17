import type { PythonConcept } from "../content/types";
import type { RobotCommand } from "../engine/execute-commands";
import type { WorkspaceMetrics } from "../engine/validate-exercise";

export interface BlocklyBlockLike {
  id: string;
  type: string;
  getNextBlock(): BlocklyBlockLike | null;
  getInputTargetBlock?(name: string): BlocklyBlockLike | null;
  getFieldValue?(name: string): unknown;
}

export interface BlocklyWorkspaceLike {
  getTopBlocks(ordered?: boolean): BlocklyBlockLike[];
  getAllBlocks(ordered?: boolean): BlocklyBlockLike[];
}

export interface SourceMapEntry {
  blockId: string;
  commandIndex: number;
  pythonLine: number;
  pseudocodeLine: number;
}

export interface WorkspaceCompileError {
  code:
    | "EMPTY_WORKSPACE"
    | "MULTIPLE_PROGRAMS"
    | "UNSUPPORTED_BLOCK"
    | "DISCONNECTED_BLOCK"
    | "COMMAND_LIMIT_EXCEEDED";
  message: string;
  blockId?: string;
  blockType?: string;
}

export interface CompiledWorkspace {
  commands: RobotCommand[];
  python: string;
  pseudocode: string;
  metrics: WorkspaceMetrics;
  sourceMap: SourceMapEntry[];
  errors: WorkspaceCompileError[];
}

export interface CompileWorkspaceOptions {
  maximumCommands?: number;
  rejectDisconnectedBlocks?: boolean;
}

interface CompileAccumulator {
  commands: RobotCommand[];
  pythonLines: string[];
  pseudocodeLines: string[];
  sourceMap: SourceMapEntry[];
  errors: WorkspaceCompileError[];
  visitedBlockIds: Set<string>;
}

interface SupportedBlock {
  command: RobotCommand["type"];
  python: string;
  pseudocode: string;
}

const supportedBlocks: Record<string, SupportedBlock> = {
  bp_drive_forward: {
    command: "move-forward",
    python: "move_forward()",
    pseudocode: "Move forward",
  },

  bp_turn_left: {
    command: "turn-left",
    python: "turn_left()",
    pseudocode: "Turn left",
  },

  bp_turn_right: {
    command: "turn-right",
    python: "turn_right()",
    pseudocode: "Turn right",
  },

  bp_deliver_package: {
    command: "deliver",
    python: "deliver()",
    pseudocode: "Deliver package",
  },

  robot_move_forward: {
    command: "move-forward",
    python: "move_forward()",
    pseudocode: "Move forward",
  },

  robot_turn_left: {
    command: "turn-left",
    python: "turn_left()",
    pseudocode: "Turn left",
  },

  robot_turn_right: {
    command: "turn-right",
    python: "turn_right()",
    pseudocode: "Turn right",
  },

  robot_deliver: {
    command: "deliver",
    python: "deliver()",
    pseudocode: "Deliver package",
  },

  // Temporary aliases for blocks that may exist in the original MVP.
  move_forward: {
    command: "move-forward",
    python: "move_forward()",
    pseudocode: "Move forward",
  },

  turn_left: {
    command: "turn-left",
    python: "turn_left()",
    pseudocode: "Turn left",
  },

  turn_right: {
    command: "turn-right",
    python: "turn_right()",
    pseudocode: "Turn right",
  },

  deliver_package: {
    command: "deliver",
    python: "deliver()",
    pseudocode: "Deliver package",
  },
};

function getConcepts(blockTypes: Record<string, number>): PythonConcept[] {
  const concepts = new Set<PythonConcept>();

  const supportedSequenceBlocks = Object.keys(blockTypes).some(
    (type) => supportedBlocks[type] !== undefined,
  );

  if (supportedSequenceBlocks) {
    concepts.add("sequence");
  }

  if ((blockTypes.bp_repeat_times ?? 0) > 0) {
    concepts.add("repeat-loop");
  }

  return [...concepts];
}

function countBlockTypes(blocks: BlocklyBlockLike[]): Record<string, number> {
  return blocks.reduce<Record<string, number>>((counts, block) => {
    counts[block.type] = (counts[block.type] ?? 0) + 1;
    return counts;
  }, {});
}

function getConnectedBlockIds(firstBlock: BlocklyBlockLike): Set<string> {
  const ids = new Set<string>();
  let current: BlocklyBlockLike | null = firstBlock;

  while (current) {
    if (ids.has(current.id)) {
      break;
    }

    ids.add(current.id);
    current = current.getNextBlock();
  }

  return ids;
}

function buildMetrics(blocks: BlocklyBlockLike[]): WorkspaceMetrics {
  const blockTypes = countBlockTypes(blocks);

  return {
    blockCount: blocks.length,
    blockTypes,
    concepts: getConcepts(blockTypes),
  };
}

function emptyResult(
  metrics: WorkspaceMetrics,
  errors: WorkspaceCompileError[],
): CompiledWorkspace {
  return {
    commands: [],
    python: "",
    pseudocode: "",
    metrics,
    sourceMap: [],
    errors,
  };
}

function readRepeatCount(block: BlocklyBlockLike): number {
  const rawValue = block.getFieldValue?.("TIMES");
  const numericValue = Number(rawValue);

  if (!Number.isFinite(numericValue)) {
    return 1;
  }

  return Math.max(1, Math.floor(numericValue));
}

function addSimpleCommand(
  block: BlocklyBlockLike,
  supportedBlock: SupportedBlock,
  accumulator: CompileAccumulator,
  maximumCommands: number,
  indentLevel: number,
): boolean {
  if (accumulator.commands.length >= maximumCommands) {
    accumulator.errors.push({
      code: "COMMAND_LIMIT_EXCEEDED",
      message: `The program exceeds the ${maximumCommands}-command compile limit.`,
      blockId: block.id,
      blockType: block.type,
    });

    return false;
  }

  const pythonLine = accumulator.pythonLines.length + 1;
  const pseudocodeLine = accumulator.pseudocodeLines.length + 1;
  const commandIndex = accumulator.commands.length;

  accumulator.commands.push({
    type: supportedBlock.command,
    sourceBlockId: block.id,
    sourceLine: pythonLine,
  });

  accumulator.pythonLines.push(
    `${"  ".repeat(indentLevel)}${supportedBlock.python}`,
  );

  accumulator.pseudocodeLines.push(
    `${"  ".repeat(indentLevel)}${pseudocodeLine}. ${supportedBlock.pseudocode}`,
  );

  accumulator.sourceMap.push({
    blockId: block.id,
    commandIndex,
    pythonLine,
    pseudocodeLine,
  });

  return true;
}

function compileBlockChain(
  firstBlock: BlocklyBlockLike | null,
  accumulator: CompileAccumulator,
  maximumCommands: number,
  indentLevel = 0,
): void {
  let current = firstBlock;

  while (current) {
    if (accumulator.visitedBlockIds.has(current.id)) {
      accumulator.errors.push({
        code: "UNSUPPORTED_BLOCK",
        message: "The workspace contains a cyclic block connection.",
        blockId: current.id,
        blockType: current.type,
      });

      return;
    }

    accumulator.visitedBlockIds.add(current.id);

    if (current.type === "bp_repeat_times") {
      const repeatCount = readRepeatCount(current);
      const body = current.getInputTargetBlock?.("DO") ?? null;

      if (!body) {
        accumulator.errors.push({
          code: "UNSUPPORTED_BLOCK",
          message: "The repeat block must contain at least one command.",
          blockId: current.id,
          blockType: current.type,
        });

        return;
      }

      const pythonLine = accumulator.pythonLines.length + 1;
      const pseudocodeLine = accumulator.pseudocodeLines.length + 1;

      accumulator.pythonLines.push(
        `${"  ".repeat(indentLevel)}for _ in range(${repeatCount}):`,
      );

      accumulator.pseudocodeLines.push(
        `${"  ".repeat(indentLevel)}${pseudocodeLine}. Repeat ${repeatCount} times:`,
      );

      for (let iteration = 0; iteration < repeatCount; iteration += 1) {
        compileBlockChain(body, accumulator, maximumCommands, indentLevel + 1);

        if (accumulator.errors.length > 0) {
          return;
        }

        // Nested blocks are intentionally replayed for each loop iteration.
        for (const blockId of [...accumulator.visitedBlockIds]) {
          if (blockId !== current.id) {
            accumulator.visitedBlockIds.delete(blockId);
          }
        }
      }

      current = current.getNextBlock();
      continue;
    }

    const supportedBlock = supportedBlocks[current.type];

    if (!supportedBlock) {
      accumulator.errors.push({
        code: "UNSUPPORTED_BLOCK",
        message: `Block type "${current.type}" is not supported by this exercise.`,
        blockId: current.id,
        blockType: current.type,
      });

      return;
    }

    const added = addSimpleCommand(
      current,
      supportedBlock,
      accumulator,
      maximumCommands,
      indentLevel,
    );

    if (!added) {
      return;
    }

    current = current.getNextBlock();
  }
}

export function compileBlocklyWorkspace(
  workspace: BlocklyWorkspaceLike,
  options: CompileWorkspaceOptions = {},
): CompiledWorkspace {
  const maximumCommands = options.maximumCommands ?? 200;
  const rejectDisconnectedBlocks = options.rejectDisconnectedBlocks ?? true;

  const allBlocks = workspace.getAllBlocks(true);
  const topBlocks = workspace.getTopBlocks(true);
  const metrics = buildMetrics(allBlocks);

  if (allBlocks.length === 0 || topBlocks.length === 0) {
    return emptyResult(metrics, [
      {
        code: "EMPTY_WORKSPACE",
        message: "Add at least one command block before running.",
      },
    ]);
  }

  if (topBlocks.length > 1 && rejectDisconnectedBlocks) {
    return emptyResult(metrics, [
      {
        code: "MULTIPLE_PROGRAMS",
        message: "Connect all command blocks into one sequence before running.",
      },
    ]);
  }

  const firstBlock = topBlocks[0];
  const connectedIds = getConnectedBlockIds(firstBlock);

  if (rejectDisconnectedBlocks && connectedIds.size !== allBlocks.length) {
    const disconnectedBlock = allBlocks.find(
      (block) => !connectedIds.has(block.id),
    );

    return emptyResult(metrics, [
      {
        code: "DISCONNECTED_BLOCK",
        message: "Every command block must be connected to the main program.",
        blockId: disconnectedBlock?.id,
        blockType: disconnectedBlock?.type,
      },
    ]);
  }

  const accumulator: CompileAccumulator = {
    commands: [],
    pythonLines: [],
    pseudocodeLines: [],
    sourceMap: [],
    errors: [],
    visitedBlockIds: new Set<string>(),
  };

  compileBlockChain(firstBlock, accumulator, maximumCommands);

  return {
    commands: accumulator.commands,
    python: accumulator.pythonLines.join("\n"),
    pseudocode: accumulator.pseudocodeLines.join("\n"),
    metrics,
    sourceMap: accumulator.sourceMap,
    errors: accumulator.errors,
  };
}
