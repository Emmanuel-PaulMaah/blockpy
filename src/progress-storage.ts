import type { ExerciseProgress } from "./content/types";

const STORAGE_KEY = "blockpy.exercise-progress.v1";

export interface ProgressStorage {
  readAll(): Record<string, ExerciseProgress>;
  read(exerciseId: string): ExerciseProgress | null;
  write(progress: ExerciseProgress): void;
  remove(exerciseId: string): void;
  clear(): void;
}

function getStorage(): Storage | null {
  if (typeof window === "undefined") {
    return null;
  }

  return window.localStorage;
}

function parseProgress(value: string | null): Record<string, ExerciseProgress> {
  if (!value) {
    return {};
  }

  try {
    const parsed: unknown = JSON.parse(value);

    if (
      typeof parsed !== "object" ||
      parsed === null ||
      Array.isArray(parsed)
    ) {
      return {};
    }

    return parsed as Record<string, ExerciseProgress>;
  } catch {
    return {};
  }
}

export const progressStorage: ProgressStorage = {
  readAll() {
    const storage = getStorage();

    if (!storage) {
      return {};
    }

    return parseProgress(storage.getItem(STORAGE_KEY));
  },

  read(exerciseId) {
    return this.readAll()[exerciseId] ?? null;
  },

  write(progress) {
    const storage = getStorage();

    if (!storage) {
      return;
    }

    const allProgress = this.readAll();

    storage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        ...allProgress,
        [progress.exerciseId]: progress,
      }),
    );
  },

  remove(exerciseId) {
    const storage = getStorage();

    if (!storage) {
      return;
    }

    const allProgress = this.readAll();
    delete allProgress[exerciseId];

    storage.setItem(STORAGE_KEY, JSON.stringify(allProgress));
  },

  clear() {
    getStorage()?.removeItem(STORAGE_KEY);
  },
};
