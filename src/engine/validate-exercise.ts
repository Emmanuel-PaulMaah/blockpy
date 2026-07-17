import type {
  ExerciseDefinition,
  RuntimeEvent,
  ValidationCheckResult,
  ValidationResult,
  ValidatorDefinition,
  WorldState,
} from "../content/types";

export interface WorkspaceMetrics {
  blockCount: number;
  blockTypes: Record<string, number>;
  concepts: string[];
}

export interface ValidationContext {
  exercise: ExerciseDefinition;
  worldState: WorldState;
  events: RuntimeEvent[];
  workspace: WorkspaceMetrics;
  runtimeError?: {
    code: string;
    message: string;
  };
}

function countEvents(events: RuntimeEvent[]): number {
  return events.filter(
    (event) =>
      event.type !== "run.started" &&
      event.type !== "run.completed" &&
      event.type !== "run.failed",
  ).length;
}

function hasCollision(events: RuntimeEvent[]): boolean {
  return events.some((event) => event.type === "robot.collision");
}

function evaluateValidator(
  validator: ValidatorDefinition,
  context: ValidationContext,
): ValidationCheckResult {
  const baseResult = {
    validatorId: validator.id,
    required: validator.required,
    feedbackKey: validator.feedbackKey,
  };

  switch (validator.type) {
    case "world.entityAt": {
      const entity = context.worldState.entities[validator.entityId];

      const passed =
        entity !== undefined &&
        entity.position.x === validator.x &&
        entity.position.y === validator.y;

      return {
        ...baseResult,
        passed,
        details: {
          entityId: validator.entityId,
          expected: {
            x: validator.x,
            y: validator.y,
          },
          actual: entity?.position,
        },
      };
    }

    case "world.allObjectivesComplete": {
      const objectives = Object.values(context.worldState.objectives);

      const passed =
        objectives.length > 0 &&
        objectives.every((objective) => objective.complete);

      return {
        ...baseResult,
        passed,
        details: {
          completed: objectives.filter((objective) => objective.complete)
            .length,
          total: objectives.length,
        },
      };
    }

    case "world.noCollision": {
      const collisionDetected = hasCollision(context.events);

      return {
        ...baseResult,
        passed: !collisionDetected,
        details: {
          collisionDetected,
        },
      };
    }

    case "workspace.mustUseBlock": {
      const count = context.workspace.blockTypes[validator.blockType] ?? 0;
      const minimum = validator.min ?? 1;

      return {
        ...baseResult,
        passed: count >= minimum,
        details: {
          blockType: validator.blockType,
          minimum,
          actual: count,
        },
      };
    }

    case "workspace.disallowBlock": {
      const count = context.workspace.blockTypes[validator.blockType] ?? 0;

      return {
        ...baseResult,
        passed: count === 0,
        details: {
          blockType: validator.blockType,
          actual: count,
        },
      };
    }

    case "workspace.maxBlocks": {
      return {
        ...baseResult,
        passed: context.workspace.blockCount <= validator.count,
        details: {
          maximum: validator.count,
          actual: context.workspace.blockCount,
        },
      };
    }

    case "workspace.mustUseConcept": {
      const passed = context.workspace.concepts.includes(validator.concept);

      return {
        ...baseResult,
        passed,
        details: {
          concept: validator.concept,
          actual: context.workspace.concepts,
        },
      };
    }

    case "runtime.maxActions": {
      const actionCount = countEvents(context.events);

      return {
        ...baseResult,
        passed: actionCount <= validator.count,
        details: {
          maximum: validator.count,
          actual: actionCount,
        },
      };
    }

    case "runtime.noError": {
      return {
        ...baseResult,
        passed: context.runtimeError === undefined,
        details: {
          runtimeError: context.runtimeError,
        },
      };
    }
  }
}

const feedbackPriority: Record<string, number> = {
  "world.noCollision": 110,
  "runtime.noError": 100,
  "runtime.maxActions": 80,
  "world.allObjectivesComplete": 70,
  "world.entityAt": 60,
  "workspace.mustUseBlock": 50,
  "workspace.mustUseConcept": 50,
  "workspace.disallowBlock": 40,
  "workspace.maxBlocks": 30,
};

function findPrimaryFailedCheck(
  exercise: ExerciseDefinition,
  checks: ValidationCheckResult[],
): ValidationCheckResult | undefined {
  const failedChecks = checks.filter((check) => !check.passed);

  return failedChecks.sort((left, right) => {
    if (left.required !== right.required) {
      return left.required ? -1 : 1;
    }

    const leftValidator = exercise.validators.find(
      (validator) => validator.id === left.validatorId,
    );

    const rightValidator = exercise.validators.find(
      (validator) => validator.id === right.validatorId,
    );

    const leftPriority = leftValidator
      ? (feedbackPriority[leftValidator.type] ?? 0)
      : 0;

    const rightPriority = rightValidator
      ? (feedbackPriority[rightValidator.type] ?? 0)
      : 0;

    return rightPriority - leftPriority;
  })[0];
}

export function validateExercise(context: ValidationContext): ValidationResult {
  const checks = context.exercise.validators.map((validator) =>
    evaluateValidator(validator, context),
  );

  const failedRequiredCheck = checks.find(
    (check) => check.required && !check.passed,
  );

  const primaryFailedCheck = findPrimaryFailedCheck(context.exercise, checks);

  return {
    passed: failedRequiredCheck === undefined,
    checks,
    primaryFeedbackKey: primaryFailedCheck?.feedbackKey,
  };
}
