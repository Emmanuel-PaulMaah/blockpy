import { create } from "zustand";

import type { BlocklyWorkspaceLike } from "./blockly/compile-workspace";
import type { ExerciseRunResult } from "./application/run-exercise";
import { runExercise } from "./application/run-exercise";
import { firstDeliveryExercise } from "./content/exercises/first-delivery";
import type {
  ExerciseDefinition,
  RuntimeEvent,
  ValidationResult,
  WorldState,
} from "./content/types";
import { createInitialWorldState } from "./engine/create-world-state";

export type RuntimePhase =
  "idle" | "compiling" | "running" | "completed" | "failed";

interface ExerciseRuntimeState {
  exercise: ExerciseDefinition;

  phase: RuntimePhase;
  result: ExerciseRunResult | null;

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

function getPhase(result: ExerciseRunResult): RuntimePhase {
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

export const useExerciseRuntime = create<ExerciseRuntimeState>((set, get) => ({
  exercise: firstDeliveryExercise,

  phase: "idle",
  result: null,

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

    set({
      phase: getPhase(result),
      result,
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
    const events = get().events;

    if (events.length === 0) {
      set({
        activeEventIndex: -1,
        activeBlockId: null,
        activePythonLine: null,
      });

      return;
    }

    const boundedIndex = Math.max(0, Math.min(index, events.length - 1));

    set({
      activeEventIndex: boundedIndex,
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

    const previousIndex = Math.max(state.activeEventIndex - 1, 0);

    state.setActiveEvent(previousIndex);
  },
}));
