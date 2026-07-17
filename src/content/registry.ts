import { firstDeliveryExercise } from "./exercises/first-delivery";
import { repeatDeliveryExercise } from "./exercises/repeat-delivery";
import { turnTheCornerExercise } from "./exercises/turn-the-corner";
import type { ExerciseDefinition, LessonDefinition } from "./types";
import { validateLessonDefinition } from "./validate-content";

export const sequenceExercises: ExerciseDefinition[] = [
  firstDeliveryExercise,
  turnTheCornerExercise,
  repeatDeliveryExercise,
];

export const sequencesLesson: LessonDefinition = {
  id: "lesson-sequences",
  unitId: "unit-python-foundations",
  slug: "sequences",
  title: "Sequences",
  summary: "Learn how Python follows instructions in a precise order.",
  primaryConcept: "sequence",
  prerequisiteLessonIds: [],
  sections: [
    {
      type: "paragraph",
      text: "A sequence is a set of instructions executed from top to bottom.",
    },
  ],
  exerciseIds: sequenceExercises.map((exercise) => exercise.id),
  estimatedMinutes: 25,
};

const lessonIssues = validateLessonDefinition(sequencesLesson);

if (lessonIssues.length > 0) {
  throw new Error(
    lessonIssues.map((issue) => `${issue.path}: ${issue.message}`).join("\n"),
  );
}

export function getExerciseById(
  exerciseId: string,
): ExerciseDefinition | undefined {
  return sequenceExercises.find((exercise) => exercise.id === exerciseId);
}
