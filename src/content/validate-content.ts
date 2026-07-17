import type {
  ExerciseDefinition,
  LessonDefinition,
  Position,
  WorldDefinition,
} from "./types";

export type ContentIssue = {
  path: string;
  message: string;
};

function isNonEmpty(value: string): boolean {
  return value.trim().length > 0;
}

function isInsideWorld(position: Position, world: WorldDefinition): boolean {
  return (
    Number.isInteger(position.x) &&
    Number.isInteger(position.y) &&
    position.x >= 0 &&
    position.x < world.width &&
    position.y >= 0 &&
    position.y < world.height
  );
}

export function validateLessonDefinition(
  lesson: LessonDefinition,
): ContentIssue[] {
  const issues: ContentIssue[] = [];

  if (!isNonEmpty(lesson.id)) {
    issues.push({
      path: "id",
      message: "Lesson id is required.",
    });
  }

  if (!isNonEmpty(lesson.slug)) {
    issues.push({
      path: "slug",
      message: "Lesson slug is required.",
    });
  }

  if (!isNonEmpty(lesson.title)) {
    issues.push({
      path: "title",
      message: "Lesson title is required.",
    });
  }

  if (lesson.estimatedMinutes <= 0) {
    issues.push({
      path: "estimatedMinutes",
      message: "Estimated minutes must be greater than zero.",
    });
  }

  if (lesson.exerciseIds.length === 0) {
    issues.push({
      path: "exerciseIds",
      message: "A lesson must contain at least one exercise.",
    });
  }

  if (new Set(lesson.exerciseIds).size !== lesson.exerciseIds.length) {
    issues.push({
      path: "exerciseIds",
      message: "Exercise ids must be unique.",
    });
  }

  return issues;
}

export function validateExerciseDefinition(
  exercise: ExerciseDefinition,
): ContentIssue[] {
  const issues: ContentIssue[] = [];

  if (!isNonEmpty(exercise.id)) {
    issues.push({
      path: "id",
      message: "Exercise id is required.",
    });
  }

  if (!isNonEmpty(exercise.slug)) {
    issues.push({
      path: "slug",
      message: "Exercise slug is required.",
    });
  }

  if (!isNonEmpty(exercise.title)) {
    issues.push({
      path: "title",
      message: "Exercise title is required.",
    });
  }

  if (exercise.version < 1 || !Number.isInteger(exercise.version)) {
    issues.push({
      path: "version",
      message: "Exercise version must be a positive integer.",
    });
  }

  if (exercise.world.width <= 0 || !Number.isInteger(exercise.world.width)) {
    issues.push({
      path: "world.width",
      message: "World width must be a positive integer.",
    });
  }

  if (exercise.world.height <= 0 || !Number.isInteger(exercise.world.height)) {
    issues.push({
      path: "world.height",
      message: "World height must be a positive integer.",
    });
  }

  for (const [index, entity] of exercise.world.entities.entries()) {
    if (!isInsideWorld(entity.position, exercise.world)) {
      issues.push({
        path: `world.entities[${index}].position`,
        message: `Entity "${entity.id}" must start inside the world.`,
      });
    }
  }

  for (const [index, tile] of exercise.world.tiles.entries()) {
    if (!isInsideWorld(tile.position, exercise.world)) {
      issues.push({
        path: `world.tiles[${index}].position`,
        message: `Tile "${tile.id}" must be inside the world.`,
      });
    }
  }

  if (exercise.execution.maximumActions <= 0) {
    issues.push({
      path: "execution.maximumActions",
      message: "Maximum actions must be greater than zero.",
    });
  }

  if (exercise.execution.timeoutMs <= 0) {
    issues.push({
      path: "execution.timeoutMs",
      message: "Execution timeout must be greater than zero.",
    });
  }

  if (exercise.validators.length === 0) {
    issues.push({
      path: "validators",
      message: "An exercise must define at least one validator.",
    });
  }

  if (!exercise.validators.some((validator) => validator.required)) {
    issues.push({
      path: "validators",
      message: "An exercise must have at least one required validator.",
    });
  }

  if (
    new Set(exercise.validators.map((validator) => validator.id)).size !==
    exercise.validators.length
  ) {
    issues.push({
      path: "validators",
      message: "Validator ids must be unique.",
    });
  }

  const hintOrders = exercise.hints.map((hint) => hint.order);

  if (new Set(hintOrders).size !== hintOrders.length) {
    issues.push({
      path: "hints",
      message: "Hint order values must be unique.",
    });
  }

  return issues;
}

export function assertValidExerciseDefinition(
  exercise: ExerciseDefinition,
): void {
  const issues = validateExerciseDefinition(exercise);

  if (issues.length === 0) {
    return;
  }

  const message = issues
    .map((issue) => `${issue.path}: ${issue.message}`)
    .join("\n");

  throw new Error(`Invalid exercise definition:\n${message}`);
}
