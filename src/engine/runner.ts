import type { LevelSpec, RunResult } from "../types";
import { RUNTIME_PY } from "./runtime_py";

declare global {
  interface Window {
    loadPyodide: any;
    pyodide: any;
  }
}

export async function ensurePyodide() {
  if (window.pyodide) return window.pyodide;
  if (!window.loadPyodide)
    throw new Error(
      "Pyodide script failed to load. Check internet connection.",
    );
  const pyodide = await window.loadPyodide({
    indexURL: "https://cdn.jsdelivr.net/pyodide/v0.23.4/full/",
  });
  // write runtime.py
  pyodide.FS.writeFile("runtime.py", RUNTIME_PY);
  return (window.pyodide = pyodide);
}

export async function loadLevel(id: string): Promise<LevelSpec> {
  const level = (await import(`../levels/${id}.json`)).default as LevelSpec;
  return level;
}

function codeWithPrelude(code: string) {
  return (
    `from runtime import drive_forward, turn_left, turn_right, deliver_package\n` +
    code
  );
}

export async function runPythonInPyodide(
  level: LevelSpec,
  userCode: string,
): Promise<RunResult> {
  const pyodide = await ensurePyodide();
  // refresh runtime each run
  pyodide.FS.writeFile(
    "runtime.py",
    pyodide.FS.readFile("runtime.py", { encoding: "utf8" }),
  );

  const program = codeWithPrelude(userCode);
  pyodide.FS.writeFile("program.py", program);

  const pyLevel = JSON.stringify({ world: level.world });

  try {
    pyodide.runPython(`
import importlib, json
import runtime
importlib.reload(runtime)
runtime.setup_level(json.loads(${JSON.stringify(pyLevel)}))

import program  # executes user code

state = runtime.get_state()
log = runtime.get_log()
`);
    const state = pyodide.globals
      .get("state")
      .toJs({ dict_hook: Object }) as any;
    const log = pyodide.globals.get("log").toJs({ dict_hook: Object }) as any[];
    const delivered = state["delivered"] as number;
    const total = state["total"] as number;
    const passed = delivered >= total;
    const res: RunResult = {
      passed,
      delivered,
      total,
      log,
      messages: [fmsg(delivered, total)],
    };
    return res;
  } catch (e: any) {
    return {
      passed: false,
      delivered: 0,
      total: level.world.deliveries.length,
      log: [],
      messages: [],
      error: String(e),
    };
  }
}

function fmsg(done: number, total: number) {
  if (done === total) return `nice — deliveries complete (${done}/${total}).`;
  return `you delivered ${done}/${total}. keep going.`;
}
