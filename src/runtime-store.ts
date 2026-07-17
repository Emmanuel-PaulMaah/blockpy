import { create } from "zustand";

import type { ExerciseRunResult } from "./application/run-exercise";
import { runExercise } from "./application/run-exercise";
import type { BlocklyWorkspaceLike } from "./blockly/compile-workspace";
import { firstDeliveryExercise } from "./content/exercises/first-delivery";
import type {
  ExerciseDefinition,
  ExerciseProgress,
  RuntimeEvent,
  ValidationResult,
  WorldState,
} from "./content/types";
import { createInitialWorldState } from "./engine/create-world-state";
import { replayWorldEvents } from "./engine/reduce-world-event";
import { progressStorage } from "./progress-storage";

export type RuntimePhase =
  "idle" | "compiling" | "running" | "completed" | "failed";

interface ExerciseRuntimeState {
  exercise: ExerciseDefinition;

  phase: RuntimePhase;
  result: ExerciseRunResult | null;
  progress: ExerciseProgress | null;

  pythonCode: string;
  pseudocode: string;

  events: RuntimeEvent[];
  worldState: WorldState;
  validation: ValidationResult | null;

  activeEventIndex: number;
  activeBlockId: string | null;
  activePythonLine: number | null;

  selectExercise: (exercise: ExerciseDefinition) => void;

  runWorkspace: (workspace: BlocklyWorkspaceLike) => ExerciseRunResult;

  resetRun: () => void;
  setActiveEvent: (index: number) => void;
  stepForward: () => void;
  stepBackward: () => void;
}

function getRuntimePhase(result: ExerciseRunResult): RuntimePhase {
  return result.status === "success" ? "completed" : "failed";
}

function getActiveSource(
  events: RuntimeEvent[],
  index: number,
): {
  activeBlockId: string | null;
  activePythonLine: number | null;
} {
  const event = events[index];

  return {
    activeBlockId: event?.sourceBlockId ?? null,
    activePythonLine: event?.sourceLine ?? null,
  };
}

function countExecutionActions(events: RuntimeEvent[]): number {
  return events.filter((event) =>
    [
      "robot.moved",
      "robot.turned",
      "robot.collision",
      "package.delivered",
    ].includes(event.type),
  ).length;
}

function buildProgress(
  exercise: ExerciseDefinition,
  result: ExerciseRunResult,
): ExerciseProgress {
  const previousProgress = progressStorage.read(exercise.id);

  const now = new Date().toISOString();
  const successful = result.status === "success";

  const currentBlockCount = result.compiled.metrics.blockCount;

  const currentActionCount = countExecutionActions(
    result.execution?.events ?? [],
  );

  const previousBestBlockCount = previousProgress?.bestMetrics?.blockCount;

  const previousBestActionCount = previousProgress?.bestMetrics?.actionCount;

  const bestBlockCount = successful
    ? previousBestBlockCount === undefined
      ? currentBlockCount
      : Math.min(previousBestBlockCount, currentBlockCount)
    : previousBestBlockCount;

  const bestActionCount = successful
    ? previousBestActionCount === undefined
      ? currentActionCount
      : Math.min(previousBestActionCount, currentActionCount)
    : previousBestActionCount;

  return {
    exerciseId: exercise.id,
    contentVersion: exercise.version,

    status: successful ? "completed" : "in-progress",

    attempts: (previousProgress?.attempts ?? 0) + 1,

    successfulAttempts:
      (previousProgress?.successfulAttempts ?? 0) + (successful ? 1 : 0),

    hintsRevealed: previousProgress?.hintsRevealed ?? [],

    firstStartedAt: previousProgress?.firstStartedAt ?? now,

    completedAt: successful
      ? (previousProgress?.completedAt ?? now)
      : previousProgress?.completedAt,

    updatedAt: now,

    bestMetrics:
      bestBlockCount !== undefined || bestActionCount !== undefined
        ? {
            blockCount: bestBlockCount,
            actionCount: bestActionCount,
          }
        : undefined,
  };
}

export const useExerciseRuntime = create<ExerciseRuntimeState>((set, get) => ({
  exercise: firstDeliveryExercise,

  phase: "idle",
  result: null,

  progress: progressStorage.read(firstDeliveryExercise.id),

  pythonCode: "",
  pseudocode: "",

  events: [],

  worldState: createInitialWorldState(firstDeliveryExercise.world),

  validation: null,

  activeEventIndex: -1,
  activeBlockId: null,
  activePythonLine: null,

  selectExercise: (exercise) => {
    set({
      exercise,

      phase: "idle",
      result: null,

      progress: progressStorage.read(exercise.id),

      pythonCode: "",
      pseudocode: "",

      events: [],

      worldState: createInitialWorldState(exercise.world),

      validation: null,

      activeEventIndex: -1,
      activeBlockId: null,
      activePythonLine: null,
    });
  },

  runWorkspace: (workspace) => {
    const exercise = get().exercise;

    set({
      phase: "compiling",
      result: null,

      activeEventIndex: -1,
      activeBlockId: null,
      activePythonLine: null,
    });

    const result = runExercise(exercise, workspace);

    const events = result.execution?.events ?? [];

    const progress = buildProgress(exercise, result);

    progressStorage.write(progress);

    set({
      phase: getRuntimePhase(result),

      result,
      progress,

      pythonCode: result.compiled.python,
      pseudocode: result.compiled.pseudocode,

      events,

      worldState: result.worldState,

      validation: result.validation ?? null,

      activeEventIndex: -1,
      activeBlockId: null,
      activePythonLine: null,
    });

    return result;
  },

  resetRun: () => {
    const exercise = get().exercise;

    set({
      phase: "idle",
      result: null,

      events: [],

      worldState: createInitialWorldState(exercise.world),

      validation: null,

      activeEventIndex: -1,
      activeBlockId: null,
      activePythonLine: null,
    });
  },

  setActiveEvent: (index) => {
    const state = get();
    const events = state.events;

    if (events.length === 0) {
      set({
        activeEventIndex: -1,
        activeBlockId: null,
        activePythonLine: null,

        worldState: createInitialWorldState(state.exercise.world),
      });

      return;
    }

    const boundedIndex = Math.max(0, Math.min(index, events.length - 1));

    const worldState = replayWorldEvents(
      createInitialWorldState(state.exercise.world),
      events.slice(0, boundedIndex + 1),
      state.exercise.world,
    );

    set({
      activeEventIndex: boundedIndex,
      worldState,

      ...getActiveSource(events, boundedIndex),
    });
  },

  stepForward: () => {
    const state = get();

    if (state.events.length === 0) {
      return;
    }

    const nextIndex = Math.min(
      state.activeEventIndex + 1,
      state.events.length - 1,
    );

    state.setActiveEvent(nextIndex);
  },

  stepBackward: () => {
    const state = get();

    if (state.events.length === 0) {
      return;
    }

    if (state.activeEventIndex <= 0) {
      set({
        activeEventIndex: -1,
        activeBlockId: null,
        activePythonLine: null,

        worldState: createInitialWorldState(state.exercise.world),
      });

      return;
    }

    state.setActiveEvent(state.activeEventIndex - 1);
  },
}));
