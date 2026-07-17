import type { ExerciseDefinition } from "../types";
import { assertValidExerciseDefinition } from "../validate-content";

export const repeatDeliveryExercise: ExerciseDefinition = {
  id: "exercise-sequences-repeat-delivery",
  lessonId: "lesson-sequences",
  slug: "repeat-delivery",
  version: 1,
  status: "draft",
  title: "Repeat the movement",
  objective: "Use repetition to reach the delivery tile.",
  instructions: [
    {
      type: "paragraph",
      text: "Repeat the move-forward command three times, then deliver.",
    },
  ],
  difficulty: 2,

  world: {
    id: "world-repeat-delivery",
    renderer: "grid-2d",
    width: 5,
    height: 3,
    theme: "warehouse",
    tiles: [
      {
        id: "goal",
        type: "goal",
        position: {
          x: 3,
          y: 1,
        },
      },
    ],
    entities: [
      {
        id: "robot",
        type: "robot",
        position: {
          x: 0,
          y: 1,
        },
        direction: "east",
      },
      {
        id: "package-1",
        type: "package",
        position: {
          x: 0,
          y: 1,
        },
        delivered: false,
      },
    ],
    objectives: [
      {
        id: "deliver-package-1",
        type: "deliver-package",
        packageId: "package-1",
        destination: {
          x: 3,
          y: 1,
        },
      },
    ],
    rules: [
      {
        type: "block-grid-boundaries",
      },
      {
        type: "block-obstacles",
      },
      {
        type: "allow-package-delivery",
      },
    ],
  },

  toolbox: {
    categories: [
      {
        id: "logic",
        name: "Logic",
        colour: "#5b80a5",
        blocks: [
          {
            type: "bp_repeat_times",
            maximumUses: 1,
          },
        ],
      },
      {
        id: "robot",
        name: "Robot",
        colour: "#a55b80",
        blocks: [
          {
            type: "bp_drive_forward",
          },
          {
            type: "bp_deliver_package",
            maximumUses: 1,
          },
        ],
      },
    ],
  },

  execution: {
    maximumActions: 20,
    timeoutMs: 5_000,
    allowNetwork: false,
  },

  validators: [
    {
      id: "complete-delivery",
      required: true,
      type: "world.allObjectivesComplete",
      feedbackKey: "feedback.complete-delivery",
    },
    {
      id: "must-use-loop",
      required: true,
      type: "workspace.mustUseConcept",
      concept: "repeat-loop",
      feedbackKey: "feedback.use-repeat-loop",
    },
    {
      id: "avoid-collision",
      required: true,
      type: "world.noCollision",
      feedbackKey: "feedback.avoid-collision",
    },
    {
      id: "runtime-success",
      required: true,
      type: "runtime.noError",
      feedbackKey: "feedback.runtime-error",
    },
  ],

  hints: [
    {
      id: "hint-repeat",
      order: 1,
      text: "Place drive forward inside the repeat block.",
    },
  ],

  solutionFixtures: [],
  concepts: ["sequence", "repeat-loop"],
};

assertValidExerciseDefinition(repeatDeliveryExercise);
