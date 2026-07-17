import type {
  Direction,
  ExerciseDefinition,
  Position,
  RuntimeEvent,
  RuntimeEventType,
  WorldState,
} from "../content/types";
import { createInitialWorldState } from "./create-world-state";
import { reduceWorldEvent } from "./reduce-world-event";

export type RobotCommand =
  | {
      type: "move-forward";
      sourceBlockId?: string;
      sourceLine?: number;
    }
  | {
      type: "turn-left";
      sourceBlockId?: string;
      sourceLine?: number;
    }
  | {
      type: "turn-right";
      sourceBlockId?: string;
      sourceLine?: number;
    }
  | {
      type: "deliver";
      sourceBlockId?: string;
      sourceLine?: number;
    };

export interface ExecutionError {
  code:
    | "ACTION_LIMIT_EXCEEDED"
    | "ROBOT_NOT_FOUND"
    | "COLLISION"
    | "PACKAGE_NOT_FOUND";
  message: string;
}

export interface ExecutionResult {
  events: RuntimeEvent[];
  finalState: WorldState;
  error?: ExecutionError;
}

const directionVectors: Record<Direction, Position> = {
  north: {
    x: 0,
    y: -1,
  },
  east: {
    x: 1,
    y: 0,
  },
  south: {
    x: 0,
    y: 1,
  },
  west: {
    x: -1,
    y: 0,
  },
};

const leftTurns: Record<Direction, Direction> = {
  north: "west",
  west: "south",
  south: "east",
  east: "north",
};

const rightTurns: Record<Direction, Direction> = {
  north: "east",
  east: "south",
  south: "west",
  west: "north",
};

function createEvent(
  sequence: number,
  type: RuntimeEventType,
  payload: Record<string, unknown> = {},
  command?: RobotCommand,
): RuntimeEvent {
  return {
    sequence,
    timestampOffsetMs: sequence * 100,
    type,
    sourceBlockId: command?.sourceBlockId,
    sourceLine: command?.sourceLine,
    payload,
  };
}

function findRobot(state: WorldState) {
  return Object.values(state.entities).find(
    (entity) => entity.type === "robot",
  );
}

function findUndeliveredPackage(state: WorldState) {
  return Object.values(state.entities).find(
    (entity) => entity.type === "package" && entity.delivered !== true,
  );
}

function createFailureResult(
  state: WorldState,
  events: RuntimeEvent[],
  exercise: ExerciseDefinition,
  error: ExecutionError,
): ExecutionResult {
  const failedEvent = createEvent(events.length + 1, "run.failed", {
    code: error.code,
    message: error.message,
  });

  const finalState = reduceWorldEvent(state, failedEvent, exercise.world);

  return {
    events: [...events, failedEvent],
    finalState,
    error,
  };
}

export function executeCommands(
  exercise: ExerciseDefinition,
  commands: RobotCommand[],
): ExecutionResult {
  let state = createInitialWorldState(exercise.world);
  const events: RuntimeEvent[] = [];

  const startedEvent = createEvent(1, "run.started");
  events.push(startedEvent);

  state = reduceWorldEvent(state, startedEvent, exercise.world);

  if (commands.length > exercise.execution.maximumActions) {
    return createFailureResult(state, events, exercise, {
      code: "ACTION_LIMIT_EXCEEDED",
      message: `Execution exceeded the ${exercise.execution.maximumActions}-action limit.`,
    });
  }

  for (const command of commands) {
    const robot = findRobot(state);

    if (!robot || !robot.direction) {
      return createFailureResult(state, events, exercise, {
        code: "ROBOT_NOT_FOUND",
        message: "The exercise world does not contain a usable robot.",
      });
    }

    if (command.type === "move-forward") {
      const vector = directionVectors[robot.direction];

      const destination = {
        x: robot.position.x + vector.x,
        y: robot.position.y + vector.y,
      };

      const moveEvent = createEvent(
        events.length + 1,
        "robot.moved",
        {
          robotId: robot.id,
          destination,
        },
        command,
      );

      const candidateState = reduceWorldEvent(state, moveEvent, exercise.world);

      if (candidateState.status === "failure") {
        const collisionEvent = createEvent(
          events.length + 1,
          "robot.collision",
          {
            robotId: robot.id,
            destination,
          },
          command,
        );

        events.push(collisionEvent);

        state = reduceWorldEvent(state, collisionEvent, exercise.world);

        return createFailureResult(state, events, exercise, {
          code: "COLLISION",
          message: `The robot cannot move to (${destination.x}, ${destination.y}).`,
        });
      }

      events.push(moveEvent);
      state = candidateState;
      continue;
    }

    if (command.type === "turn-left" || command.type === "turn-right") {
      const direction =
        command.type === "turn-left"
          ? leftTurns[robot.direction]
          : rightTurns[robot.direction];

      const turnEvent = createEvent(
        events.length + 1,
        "robot.turned",
        {
          robotId: robot.id,
          direction,
        },
        command,
      );

      events.push(turnEvent);

      state = reduceWorldEvent(state, turnEvent, exercise.world);

      continue;
    }

    const packageEntity = findUndeliveredPackage(state);

    if (!packageEntity) {
      return createFailureResult(state, events, exercise, {
        code: "PACKAGE_NOT_FOUND",
        message: "There is no undelivered package available.",
      });
    }

    const deliveryEvent = createEvent(
      events.length + 1,
      "package.delivered",
      {
        packageId: packageEntity.id,
        position: {
          ...robot.position,
        },
      },
      command,
    );

    events.push(deliveryEvent);

    state = reduceWorldEvent(state, deliveryEvent, exercise.world);
  }

  const completedEvent = createEvent(events.length + 1, "run.completed");

  events.push(completedEvent);

  state = reduceWorldEvent(state, completedEvent, exercise.world);

  return {
    events,
    finalState: state,
  };
}
