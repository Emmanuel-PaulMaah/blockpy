export type ContentStatus = "draft" | "published" | "archived";

export type PythonConcept =
  | "sequence"
  | "debugging"
  | "repeat-loop"
  | "nested-loop"
  | "boolean"
  | "condition"
  | "variable"
  | "comparison"
  | "function"
  | "parameter"
  | "text-code";

export type Direction = "north" | "east" | "south" | "west";

export type Position = {
  x: number;
  y: number;
};

export interface CourseDefinition {
  id: string;
  slug: string;
  version: number;
  title: string;
  description: string;
  audience: string;
  unitIds: string[];
  status: ContentStatus;
}

export interface UnitDefinition {
  id: string;
  courseId: string;
  slug: string;
  title: string;
  description: string;
  lessonIds: string[];
}

export interface LessonDefinition {
  id: string;
  unitId: string;
  slug: string;
  title: string;
  summary: string;
  primaryConcept: PythonConcept;
  prerequisiteLessonIds: string[];
  sections: LessonSection[];
  exerciseIds: string[];
  estimatedMinutes: number;
}

export type LessonSection =
  | {
      type: "heading";
      text: string;
    }
  | {
      type: "paragraph";
      text: string;
    }
  | {
      type: "code";
      language: "python" | "pseudocode";
      code: string;
    }
  | {
      type: "callout";
      tone: "information" | "tip" | "warning";
      title?: string;
      text: string;
    };

export interface ExerciseDefinition {
  id: string;
  lessonId: string;
  slug: string;
  version: number;
  status: ContentStatus;
  title: string;
  objective: string;
  instructions: InstructionBlock[];
  difficulty: 1 | 2 | 3;
  world: WorldDefinition;
  toolbox: ToolboxDefinition;
  starterWorkspace?: SerializedWorkspace;
  starterPython?: string;
  execution: ExecutionPolicy;
  validators: ValidatorDefinition[];
  hints: HintDefinition[];
  solutionFixtures: SolutionFixture[];
  concepts: PythonConcept[];
}

export type InstructionBlock =
  | {
      type: "paragraph";
      text: string;
    }
  | {
      type: "ordered-list";
      items: string[];
    }
  | {
      type: "callout";
      tone: "information" | "tip" | "warning";
      text: string;
    };

export interface ToolboxDefinition {
  categories: ToolboxCategoryDefinition[];
}

export interface ToolboxCategoryDefinition {
  id: string;
  name: string;
  colour: string;
  blocks: ToolboxBlockDefinition[];
}

export interface ToolboxBlockDefinition {
  type: string;
  enabled?: boolean;
  maximumUses?: number;
}

export interface SerializedWorkspace {
  schemaVersion: number;
  format: "blockly-json";
  data: Record<string, unknown>;
}

export interface ExecutionPolicy {
  maximumActions: number;
  timeoutMs: number;
  allowNetwork: false;
}

export interface HintDefinition {
  id: string;
  order: number;
  text: string;
}

export interface SolutionFixture {
  id: string;
  name: string;
  expectedToPass: boolean;
  workspace?: SerializedWorkspace;
  python?: string;
}

export interface WorldDefinition {
  id: string;
  renderer: "grid-2d";
  width: number;
  height: number;
  tiles: TileDefinition[];
  entities: EntityDefinition[];
  objectives: ObjectiveDefinition[];
  rules: WorldRuleDefinition[];
  theme?: string;
}

export interface TileDefinition {
  id: string;
  position: Position;
  type: "floor" | "wall" | "goal" | "hazard";
}

export type EntityDefinition =
  | {
      id: string;
      type: "robot";
      position: Position;
      direction: Direction;
    }
  | {
      id: string;
      type: "package";
      position: Position;
      delivered: boolean;
    }
  | {
      id: string;
      type: "obstacle";
      position: Position;
    };

export type ObjectiveDefinition =
  | {
      id: string;
      type: "deliver-package";
      packageId: string;
      destination: Position;
    }
  | {
      id: string;
      type: "reach-position";
      entityId: string;
      destination: Position;
    };

export type WorldRuleDefinition =
  | {
      type: "block-grid-boundaries";
    }
  | {
      type: "block-obstacles";
    }
  | {
      type: "allow-package-delivery";
    };

export interface EntityState {
  id: string;
  type: EntityDefinition["type"];
  position: Position;
  direction?: Direction;
  delivered?: boolean;
}

export interface ObjectiveState {
  id: string;
  complete: boolean;
}

export interface WorldState {
  tick: number;
  entities: Record<string, EntityState>;
  objectives: Record<string, ObjectiveState>;
  variables: Record<string, number | string | boolean>;
  status: "idle" | "running" | "success" | "failure";
}

export interface RuntimeEvent {
  sequence: number;
  timestampOffsetMs: number;
  type: RuntimeEventType;
  sourceBlockId?: string;
  sourceLine?: number;
  payload: Record<string, unknown>;
}

export type RuntimeEventType =
  | "run.started"
  | "robot.moved"
  | "robot.turned"
  | "robot.collision"
  | "package.delivered"
  | "run.completed"
  | "run.failed";

export type ValidatorDefinition =
  | {
      id: string;
      required: boolean;
      type: "world.entityAt";
      entityId: string;
      x: number;
      y: number;
      feedbackKey: string;
    }
  | {
      id: string;
      required: boolean;
      type: "world.allObjectivesComplete";
      feedbackKey: string;
    }
  | {
      id: string;
      required: boolean;
      type: "world.noCollision";
      feedbackKey: string;
    }
  | {
      id: string;
      required: boolean;
      type: "workspace.mustUseBlock";
      blockType: string;
      min?: number;
      feedbackKey: string;
    }
  | {
      id: string;
      required: boolean;
      type: "workspace.disallowBlock";
      blockType: string;
      feedbackKey: string;
    }
  | {
      id: string;
      required: boolean;
      type: "workspace.maxBlocks";
      count: number;
      feedbackKey: string;
    }
  | {
      id: string;
      required: boolean;
      type: "workspace.mustUseConcept";
      concept: PythonConcept;
      feedbackKey: string;
    }
  | {
      id: string;
      required: boolean;
      type: "runtime.maxActions";
      count: number;
      feedbackKey: string;
    }
  | {
      id: string;
      required: boolean;
      type: "runtime.noError";
      feedbackKey: string;
    };

export interface ValidationCheckResult {
  validatorId: string;
  passed: boolean;
  required: boolean;
  feedbackKey: string;
  details?: Record<string, unknown>;
}

export interface ValidationResult {
  passed: boolean;
  checks: ValidationCheckResult[];
  primaryFeedbackKey?: string;
}

export interface ExerciseProgress {
  exerciseId: string;
  contentVersion: number;
  status: "not-started" | "in-progress" | "completed";
  attempts: number;
  successfulAttempts: number;
  hintsRevealed: number[];
  bestMetrics?: {
    blockCount?: number;
    actionCount?: number;
  };
  workspace?: SerializedWorkspace;
  firstStartedAt?: string;
  completedAt?: string;
  updatedAt: string;
}
