import type { ExerciseDefinition } from "../types";
import { assertValidExerciseDefinition } from "../validate-content";

export const turnTheCornerExercise: ExerciseDefinition = {
  id: "exercise-sequences-turn-corner",
  lessonId: "lesson-sequences",
  slug: "turn-the-corner",
  version: 1,
  status: "draft",
  title: "Turn the corner",
  objective: "Move around the corner and deliver the package.",
  instructions: [
    {
      type: "paragraph",
      text: "Move east, turn south, then reach the delivery tile.",
    },
  ],
  difficulty: 1,

  world: {
    id: "world-turn-the-corner",
    renderer: "grid-2d",
    width: 4,
    height: 4,
    theme: "warehouse",
    tiles: [
      {
        id: "goal",
        type: "goal",
        position: {
          x: 2,
          y: 2,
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
          x: 2,
          y: 2,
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
        id: "robot",
        name: "Robot",
        colour: "#a55b80",
        blocks: [
          {
            type: "bp_drive_forward",
          },
          {
            type: "bp_turn_right",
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
      id: "avoid-collision",
      required: true,
      type: "world.noCollision",
      feedbackKey: "feedback.avoid-collision",
    },
    {
      id: "runtime-limit",
      required: true,
      type: "runtime.maxActions",
      count: 20,
      feedbackKey: "feedback.too-many-actions",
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
      id: "hint-turn",
      order: 1,
      text: "The robot must change direction after moving east.",
    },
  ],

  solutionFixtures: [],
  concepts: ["sequence"],
};

assertValidExerciseDefinition(turnTheCornerExercise);
