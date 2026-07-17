import { describe, expect, it } from "vitest";

import { firstDeliveryExercise } from "./exercises/first-delivery";
import { validateExerciseDefinition } from "./validate-content";

describe("validateExerciseDefinition", () => {
  it("accepts the first delivery exercise", () => {
    expect(validateExerciseDefinition(firstDeliveryExercise)).toEqual([]);
  });

  it("rejects an entity positioned outside the world", () => {
    const invalidExercise = structuredClone(firstDeliveryExercise);

    const robot = invalidExercise.world.entities.find(
      (entity) => entity.id === "robot",
    );

    if (!robot) {
      throw new Error("Test fixture is missing the robot entity.");
    }

    robot.position.x = invalidExercise.world.width;

    expect(validateExerciseDefinition(invalidExercise)).toContainEqual({
      path: "world.entities[0].position",
      message: 'Entity "robot" must start inside the world.',
    });
  });

  it("requires at least one required validator", () => {
    const invalidExercise = structuredClone(firstDeliveryExercise);

    invalidExercise.validators = invalidExercise.validators.map(
      (validator) => ({
        ...validator,
        required: false,
      }),
    );

    expect(validateExerciseDefinition(invalidExercise)).toContainEqual({
      path: "validators",
      message: "An exercise must have at least one required validator.",
    });
  });

  it("rejects duplicate validator ids", () => {
    const invalidExercise = structuredClone(firstDeliveryExercise);

    invalidExercise.validators[1] = {
      ...invalidExercise.validators[1],
      id: invalidExercise.validators[0].id,
    };

    expect(validateExerciseDefinition(invalidExercise)).toContainEqual({
      path: "validators",
      message: "Validator ids must be unique.",
    });
  });
});
