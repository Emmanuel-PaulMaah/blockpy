import React from "react";
import { useApp } from "../store";
import Editor from "@monaco-editor/react";

export default function CodePane() {
  const python = useApp((s) => s.pythonCode);
  return (
    <Editor
      height="55%"
      language="python"
      theme="vs-light"
      value={python}
      options={{ readOnly: true, minimap: { enabled: false }, fontSize: 13 }}
    />
  );
}
