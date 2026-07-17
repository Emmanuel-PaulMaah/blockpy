import {
  compileBlocklyWorkspace,
  type BlocklyWorkspaceLike,
  type CompiledWorkspace,
  type WorkspaceCompileError,
} from "../blockly/compile-workspace";
import type {
  ExerciseDefinition,
  ValidationResult,
  WorldState,
} from "../content/types";
import {
  executeCommands,
  type ExecutionError,
  type ExecutionResult,
} from "../engine/execute-commands";
import { createInitialWorldState } from "../engine/create-world-state";
import { validateExercise } from "../engine/validate-exercise";

export type ExerciseRunStatus =
  "compile-failed" | "execution-failed" | "validation-failed" | "success";

export interface LearnerFeedback {
  kind: "error" | "warning" | "success";
  code: string;
  message: string;
  blockId?: string;
  pythonLine?: number;
}

export interface ExerciseRunResult {
  status: ExerciseRunStatus;
  compiled: CompiledWorkspace;
  execution?: ExecutionResult;
  validation?: ValidationResult;
  worldState: WorldState;
  feedback: LearnerFeedback[];
}

const feedbackMessages: Record<string, string> = {
  "feedback.complete-delivery":
    "The package has not reached the delivery destination yet.",

  "feedback.avoid-collision":
    "The robot collided with the edge of the world or an obstacle.",

  "feedback.too-many-actions":
    "Your program used more actions than this exercise allows.",

  "feedback.runtime-error": "The program stopped because of a runtime error.",

  "feedback.too-many-blocks": "Try solving the exercise with fewer blocks.",

  "feedback.use-two-move-blocks": "Use at least two move-forward blocks.",

  "feedback.try-fewer-blocks":
    "The solution works, but it can be completed with fewer blocks.",

  "feedback.use-repeat-loop": "Use a repeat block as part of your solution.",
};

function mapCompileError(error: WorkspaceCompileError): LearnerFeedback {
  return {
    kind: "error",
    code: error.code,
    message: error.message,
    blockId: error.blockId,
  };
}

function mapExecutionError(
  error: ExecutionError,
  compiled: CompiledWorkspace,
): LearnerFeedback {
  const relatedEventIndex = compiled.commands.findIndex(
    (_, commandIndex) => commandIndex === compiled.commands.length - 1,
  );

  const source = compiled.sourceMap[relatedEventIndex];

  return {
    kind: "error",
    code: error.code,
    message: error.message,
    blockId: source?.blockId,
    pythonLine: source?.pythonLine,
  };
}

function mapValidationFeedback(
  validation: ValidationResult,
): LearnerFeedback[] {
  return validation.checks
    .filter((check) => !check.passed)
    .map((check) => ({
      kind: check.required ? "error" : "warning",
      code: check.feedbackKey,
      message:
        feedbackMessages[check.feedbackKey] ??
        "The solution did not satisfy one of the exercise requirements.",
    }));
}

function createSuccessFeedback(): LearnerFeedback {
  return {
    kind: "success",
    code: "exercise.completed",
    message: "Exercise completed successfully.",
  };
}

export function runExercise(
  exercise: ExerciseDefinition,
  workspace: BlocklyWorkspaceLike,
): ExerciseRunResult {
  const compiled = compileBlocklyWorkspace(workspace, {
    maximumCommands: exercise.execution.maximumActions,
    rejectDisconnectedBlocks: true,
  });

  if (compiled.errors.length > 0) {
    return {
      status: "compile-failed",
      compiled,
      worldState: createInitialWorldState(exercise.world),
      feedback: compiled.errors.map(mapCompileError),
    };
  }

  const execution = executeCommands(exercise, compiled.commands);

  const validation = validateExercise({
    exercise,
    worldState: execution.finalState,
    events: execution.events,
    workspace: compiled.metrics,
    runtimeError: execution.error,
  });

  const validationFeedback = mapValidationFeedback(validation);

  if (execution.error) {
    return {
      status: "execution-failed",
      compiled,
      execution,
      validation,
      worldState: execution.finalState,
      feedback: [
        mapExecutionError(execution.error, compiled),
        ...validationFeedback.filter(
          (feedback) => feedback.code !== "feedback.runtime-error",
        ),
      ],
    };
  }

  if (!validation.passed) {
    return {
      status: "validation-failed",
      compiled,
      execution,
      validation,
      worldState: execution.finalState,
      feedback: validationFeedback,
    };
  }

  const optionalWarnings = validationFeedback.filter(
    (feedback) => feedback.kind === "warning",
  );

  return {
    status: "success",
    compiled,
    execution,
    validation,
    worldState: execution.finalState,
    feedback: [createSuccessFeedback(), ...optionalWarnings],
  };
}
