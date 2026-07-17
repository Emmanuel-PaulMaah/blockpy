import type {
  EntityState,
  ObjectiveState,
  WorldDefinition,
  WorldState,
} from "../content/types";

export function createInitialWorldState(world: WorldDefinition): WorldState {
  const entities = Object.fromEntries(
    world.entities.map((entity): [string, EntityState] => [
      entity.id,
      {
        id: entity.id,
        type: entity.type,
        position: {
          ...entity.position,
        },
        ...("direction" in entity
          ? {
              direction: entity.direction,
            }
          : {}),
        ...("delivered" in entity
          ? {
              delivered: entity.delivered,
            }
          : {}),
      },
    ]),
  );

  const objectives = Object.fromEntries(
    world.objectives.map((objective): [string, ObjectiveState] => [
      objective.id,
      {
        id: objective.id,
        complete: false,
      },
    ]),
  );

  return {
    tick: 0,
    entities,
    objectives,
    variables: {},
    status: "idle",
  };
}
