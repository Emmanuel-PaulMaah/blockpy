import { useEffect, useRef } from "react";
import Editor, { type OnMount } from "@monaco-editor/react";
import type * as Monaco from "monaco-editor";

import { useExerciseRuntime } from "../runtime-store";

export default function CodePane() {
  const pythonCode = useExerciseRuntime((state) => state.pythonCode);

  const activePythonLine = useExerciseRuntime(
    (state) => state.activePythonLine,
  );

  const editorRef = useRef<Monaco.editor.IStandaloneCodeEditor | null>(null);

  const monacoRef = useRef<typeof Monaco | null>(null);

  const decorationsRef = useRef<string[]>([]);

  const handleMount: OnMount = (editor, monaco) => {
    editorRef.current = editor;
    monacoRef.current = monaco;
  };

  useEffect(() => {
    const editor = editorRef.current;
    const monaco = monacoRef.current;

    if (!editor || !monaco) {
      return;
    }

    decorationsRef.current = editor.deltaDecorations(
      decorationsRef.current,
      activePythonLine
        ? [
            {
              range: new monaco.Range(activePythonLine, 1, activePythonLine, 1),

              options: {
                isWholeLine: true,
                className: "active-python-line",
              },
            },
          ]
        : [],
    );

    if (activePythonLine) {
      editor.revealLineInCenter(activePythonLine);
    }
  }, [activePythonLine]);

  return (
    <Editor
      height="100%"
      language="python"
      theme="vs-light"
      value={pythonCode || "# Build a program with blocks to see Python."}
      onMount={handleMount}
      options={{
        readOnly: true,
        minimap: {
          enabled: false,
        },
        fontSize: 14,
        lineNumbers: "on",
        scrollBeyondLastLine: false,
        padding: {
          top: 16,
        },
      }}
    />
  );
}
