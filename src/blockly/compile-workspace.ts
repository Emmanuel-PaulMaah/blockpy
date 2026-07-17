import type { PythonConcept } from "../content/types";
import type { RobotCommand } from "../engine/execute-commands";
import type { WorkspaceMetrics } from "../engine/validate-exercise";

export interface BlocklyBlockLike {
  id: string;
  type: string;
  getNextBlock(): BlocklyBlockLike | null;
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

interface SupportedBlock {
  command: RobotCommand["type"];
  python: string;
  pseudocode: string;
}

const supportedBlocks: Record<string, SupportedBlock> = {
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

  const commands: RobotCommand[] = [];
  const pythonLines: string[] = [];
  const pseudocodeLines: string[] = [];
  const sourceMap: SourceMapEntry[] = [];
  const errors: WorkspaceCompileError[] = [];

  let current: BlocklyBlockLike | null = firstBlock;

  while (current) {
    const supportedBlock = supportedBlocks[current.type];

    if (!supportedBlock) {
      errors.push({
        code: "UNSUPPORTED_BLOCK",
        message: `Block type "${current.type}" is not supported by this exercise.`,
        blockId: current.id,
        blockType: current.type,
      });

      break;
    }

    if (commands.length >= maximumCommands) {
      errors.push({
        code: "COMMAND_LIMIT_EXCEEDED",
        message: `The program exceeds the ${maximumCommands}-command compile limit.`,
        blockId: current.id,
        blockType: current.type,
      });

      break;
    }

    const pythonLine = pythonLines.length + 1;
    const pseudocodeLine = pseudocodeLines.length + 1;
    const commandIndex = commands.length;

    commands.push({
      type: supportedBlock.command,
      sourceBlockId: current.id,
      sourceLine: pythonLine,
    });

    pythonLines.push(supportedBlock.python);
    pseudocodeLines.push(`${pseudocodeLine}. ${supportedBlock.pseudocode}`);

    sourceMap.push({
      blockId: current.id,
      commandIndex,
      pythonLine,
      pseudocodeLine,
    });

    current = current.getNextBlock();
  }

  return {
    commands,
    python: pythonLines.join("\n"),
    pseudocode: pseudocodeLines.join("\n"),
    metrics,
    sourceMap,
    errors,
  };
}
