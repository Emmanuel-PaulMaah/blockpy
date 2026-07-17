import type {
  Direction,
  Position,
  RuntimeEvent,
  WorldDefinition,
  WorldState,
} from "../content/types";

function cloneWorldState(state: WorldState): WorldState {
  return {
    ...state,

    entities: Object.fromEntries(
      Object.entries(state.entities).map(([id, entity]) => [
        id,
        {
          ...entity,
          position: {
            ...entity.position,
          },
        },
      ]),
    ),

    objectives: Object.fromEntries(
      Object.entries(state.objectives).map(([id, objective]) => [
        id,
        {
          ...objective,
        },
      ]),
    ),

    variables: {
      ...state.variables,
    },
  };
}

function readString(
  payload: Record<string, unknown>,
  key: string,
): string | undefined {
  const value = payload[key];

  return typeof value === "string" ? value : undefined;
}

function readDirection(
  payload: Record<string, unknown>,
  key: string,
): Direction | undefined {
  const value = readString(payload, key);

  if (
    value === "north" ||
    value === "east" ||
    value === "south" ||
    value === "west"
  ) {
    return value;
  }

  return undefined;
}

function readPosition(
  payload: Record<string, unknown>,
  key: string,
): Position | undefined {
  const value = payload[key];

  if (
    typeof value !== "object" ||
    value === null ||
    !("x" in value) ||
    !("y" in value)
  ) {
    return undefined;
  }

  const x = value.x;
  const y = value.y;

  if (typeof x !== "number" || typeof y !== "number") {
    return undefined;
  }

  return {
    x,
    y,
  };
}

function positionsMatch(left: Position, right: Position): boolean {
  return left.x === right.x && left.y === right.y;
}

function isInsideWorld(position: Position, world: WorldDefinition): boolean {
  return (
    position.x >= 0 &&
    position.x < world.width &&
    position.y >= 0 &&
    position.y < world.height
  );
}

function hasObstacleAt(position: Position, state: WorldState): boolean {
  return Object.values(state.entities).some(
    (entity) =>
      entity.type === "obstacle" && positionsMatch(entity.position, position),
  );
}

function hasWallAt(position: Position, world: WorldDefinition): boolean {
  return world.tiles.some(
    (tile) => tile.type === "wall" && positionsMatch(tile.position, position),
  );
}

function updateObjectiveCompletion(
  state: WorldState,
  world: WorldDefinition,
): void {
  for (const objective of world.objectives) {
    if (objective.type === "reach-position") {
      const entity = state.entities[objective.entityId];

      state.objectives[objective.id].complete =
        entity !== undefined &&
        positionsMatch(entity.position, objective.destination);

      continue;
    }

    if (objective.type === "deliver-package") {
      const packageEntity = state.entities[objective.packageId];

      state.objectives[objective.id].complete =
        packageEntity !== undefined &&
        packageEntity.delivered === true &&
        positionsMatch(packageEntity.position, objective.destination);
    }
  }
}

function updateRunStatus(state: WorldState): void {
  const objectives = Object.values(state.objectives);

  if (
    objectives.length > 0 &&
    objectives.every((objective) => objective.complete)
  ) {
    state.status = "success";
  }
}

export function reduceWorldEvent(
  currentState: WorldState,
  event: RuntimeEvent,
  world: WorldDefinition,
): WorldState {
  const nextState = cloneWorldState(currentState);

  nextState.tick += 1;

  switch (event.type) {
    case "run.started": {
      nextState.status = "running";
      break;
    }

    case "robot.turned": {
      const robotId = readString(event.payload, "robotId");
      const direction = readDirection(event.payload, "direction");

      if (!robotId || !direction) {
        nextState.status = "failure";
        break;
      }

      const robot = nextState.entities[robotId];

      if (!robot || robot.type !== "robot") {
        nextState.status = "failure";
        break;
      }

      robot.direction = direction;
      break;
    }

    case "robot.moved": {
      const robotId = readString(event.payload, "robotId");
      const destination = readPosition(event.payload, "destination");

      if (!robotId || !destination) {
        nextState.status = "failure";
        break;
      }

      const robot = nextState.entities[robotId];

      if (!robot || robot.type !== "robot") {
        nextState.status = "failure";
        break;
      }

      const blocked =
        !isInsideWorld(destination, world) ||
        hasObstacleAt(destination, nextState) ||
        hasWallAt(destination, world);

      if (blocked) {
        nextState.status = "failure";
        break;
      }

      robot.position = destination;
      break;
    }

    case "robot.collision": {
      nextState.status = "failure";
      break;
    }

    case "package.delivered": {
      const packageId = readString(event.payload, "packageId");
      const position = readPosition(event.payload, "position");

      if (!packageId || !position) {
        nextState.status = "failure";
        break;
      }

      const packageEntity = nextState.entities[packageId];

      if (!packageEntity || packageEntity.type !== "package") {
        nextState.status = "failure";
        break;
      }

      packageEntity.position = position;
      packageEntity.delivered = true;
      break;
    }

    case "run.completed": {
      updateObjectiveCompletion(nextState, world);
      updateRunStatus(nextState);

      if (nextState.status !== "success") {
        nextState.status = "failure";
      }

      break;
    }

    case "run.failed": {
      nextState.status = "failure";
      break;
    }
  }

  if (
    event.type !== "run.completed" &&
    event.type !== "run.failed" &&
    nextState.status !== "failure"
  ) {
    updateObjectiveCompletion(nextState, world);
    updateRunStatus(nextState);
  }

  return nextState;
}

export function replayWorldEvents(
  initialState: WorldState,
  events: RuntimeEvent[],
  world: WorldDefinition,
): WorldState {
  return [...events]
    .sort((left, right) => left.sequence - right.sequence)
    .reduce(
      (state, event) => reduceWorldEvent(state, event, world),
      initialState,
    );
}
