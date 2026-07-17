import { create } from "zustand";
import type { LevelSpec, RunResult } from "./types";

type AppState = {
  level: LevelSpec | null;
  pythonCode: string;
  pseudoCode: string;
  runResult: RunResult | null;
  setLevel: (l: LevelSpec) => void;
  setPythonCode: (s: string) => void;
  setPseudoCode: (s: string) => void;
  setRunResult: (r: RunResult | null) => void;
};

export const useApp = create<AppState>((set) => ({
  level: null,
  pythonCode: "",
  pseudoCode: "",
  runResult: null,
  setLevel: (l) => set({ level: l }),
  setPythonCode: (s) => set({ pythonCode: s }),
  setPseudoCode: (s) => set({ pseudoCode: s }),
  setRunResult: (r) => set({ runResult: r }),
}));
