import React, { useEffect } from "react";
import { useApp } from "./store";
import Workspace from "./components/Workspace";
import CodePane from "./components/CodePane";
import WorldView from "./components/WorldView";
import { loadLevel, runPythonInPyodide } from "./engine/runner";
import type { RunResult } from "./types";

export default function App() {
  const level = useApp((s) => s.level);
  const setLevel = useApp((s) => s.setLevel);
  const pythonCode = useApp((s) => s.pythonCode);
  const pseudoCode = useApp((s) => s.pseudoCode);
  const runResult = useApp((s) => s.runResult);
  const setRunResult = useApp((s) => s.setRunResult);

  useEffect(() => {
    (async () => {
      const level = await loadLevel("deliver_3");
      setLevel(level);
    })();
  }, []);

  const onRun = async () => {
    if (!level) return;
    try {
      const res = await runPythonInPyodide(level, pythonCode);
      setRunResult(res);
    } catch (e: any) {
      const r: RunResult = {
        passed: false,
        total: level.world.deliveries.length,
        delivered: 0,
        log: [],
        messages: [],
        error: String(e),
      };
      setRunResult(r);
    }
  };

  const onReset = () => setRunResult(null);

  return (
    <div className="app">
      <div className="panel">
        <h2>Blocks</h2>
        <div className="content">{level && <Workspace level={level} />}</div>
        <div className="toolbar">
          <button onClick={onRun}>Run ▶</button>
          <button onClick={onReset}>Reset ↺</button>
        </div>
      </div>

      <div className="panel">
        <h2>World</h2>
        <div className="content">
          {level && <WorldView level={level} log={runResult?.log ?? []} />}
        </div>
        <div className="toolbar">
          <div>
            {runResult
              ? runResult.passed
                ? "✅ Passed"
                : "❌ Not yet"
              : "Run the program to see results"}
          </div>
          {runResult?.error && (
            <div style={{ color: "crimson" }}>{runResult.error}</div>
          )}
        </div>
      </div>

      <div className="panel">
        <h2>Code</h2>
        <div className="content">
          <CodePane />
        </div>
        <div className="log">
          <strong>Pseudocode</strong>
          <pre>{pseudoCode}</pre>
          <strong>Messages</strong>
          <div>
            {runResult?.messages?.map((m, i) => (
              <div key={i}>• {m}</div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
