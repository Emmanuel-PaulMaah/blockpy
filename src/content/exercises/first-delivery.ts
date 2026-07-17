import type { ExerciseDefinition } from "../types";
import { assertValidExerciseDefinition } from "../validate-content";

export const firstDeliveryExercise: ExerciseDefinition = {
  id: "exercise-sequences-first-delivery",
  lessonId: "lesson-sequences",
  slug: "first-delivery",
  version: 1,
  status: "draft",

  title: "First delivery",

  objective:
    "Move the robot to the package destination and deliver the package.",

  instructions: [
    {
      type: "paragraph",
      text: "Build a sequence of commands that moves the robot two spaces east.",
    },
    {
      type: "ordered-list",
      items: [
        "Move forward once.",
        "Move forward again.",
        "Deliver the package.",
      ],
    },
  ],

  difficulty: 1,

  world: {
    id: "world-first-delivery",
    renderer: "grid-2d",
    width: 4,
    height: 3,
    theme: "warehouse",

    tiles: [
      {
        id: "delivery-tile",
        type: "goal",
        position: {
          x: 2,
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
          x: 2,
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
            type: "bp_move_forward",
          },
          {
            type: "bp_turn_left",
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
      id: "all-objectives-complete",
      required: true,
      type: "world.allObjectivesComplete",
      feedbackKey: "feedback.complete-delivery",
    },
    {
      id: "no-collision",
      required: true,
      type: "world.noCollision",
      feedbackKey: "feedback.avoid-collision",
    },
    {
      id: "maximum-actions",
      required: true,
      type: "runtime.maxActions",
      count: 20,
      feedbackKey: "feedback.too-many-actions",
    },
    {
      id: "no-runtime-error",
      required: true,
      type: "runtime.noError",
      feedbackKey: "feedback.runtime-error",
    },
  ],

  hints: [
    {
      id: "hint-first-command",
      order: 1,
      text: "The robot begins facing east, so moving forward takes it toward the destination.",
    },
    {
      id: "hint-count-spaces",
      order: 2,
      text: "Count the spaces between the robot and the delivery tile.",
    },
    {
      id: "hint-full-sequence",
      order: 3,
      text: "Use move forward, move forward, then deliver.",
    },
  ],

  solutionFixtures: [
    {
      id: "valid-basic-solution",
      name: "Move twice and deliver",
      expectedToPass: true,
      python: ["move_forward()", "move_forward()", "deliver()"].join("\n"),
    },
    {
      id: "invalid-short-solution",
      name: "Stops before the destination",
      expectedToPass: false,
      python: ["move_forward()", "deliver()"].join("\n"),
    },
  ],

  concepts: ["sequence"],
};

assertValidExerciseDefinition(firstDeliveryExercise);
