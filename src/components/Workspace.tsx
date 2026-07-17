import React, { useEffect, useRef } from "react";
import * as Blockly from "blockly";
import "blockly/blocks";
import * as BlocklyPython from "blockly/python";
const pythonGenerator: any =
  (BlocklyPython as any).pythonGenerator || (BlocklyPython as any).default;

import type { LevelSpec } from "../types";
import { useApp } from "../store";
import {
  installCustomBlocks,
  pseudoCodeGenerator,
  makeToolboxXml,
} from "../blockly";

type Props = { level: LevelSpec };

export default function Workspace({ level }: Props) {
  const divRef = useRef<HTMLDivElement>(null);
  const workspaceRef = useRef<Blockly.WorkspaceSvg | null>(null);
  const setPython = useApp((s) => s.setPythonCode);
  const setPseudo = useApp((s) => s.setPseudoCode);

  useEffect(() => {
    if (!divRef.current) return;
    installCustomBlocks();

    const toolboxXml = makeToolboxXml(level.allowedBlocks);
    const workspace = Blockly.inject(divRef.current, {
      toolbox: toolboxXml,
      trashcan: true,
      renderer: "zelos",
      scrollbars: true,
      move: { scrollbars: true, wheel: true, drag: true },
      zoom: { controls: true },
    });
    workspaceRef.current = workspace;

    if (level.starterWorkspaceXml) {
      // parse XML with the new API
      const xml = (Blockly.utils as any).xml.textToDom(
        level.starterWorkspaceXml as string,
      );
      // load into the workspace (keep backward compatibility with different builds)
      if ((Blockly as any).Xml?.domToWorkspace) {
        (Blockly as any).Xml.domToWorkspace(xml, workspace);
      } else if ((Blockly as any).Xml?.appendDomToWorkspace) {
        (Blockly as any).Xml.appendDomToWorkspace(xml, workspace);
      } else {
        console.warn(
          "Blockly.Xml loader not found; skipping starterWorkspaceXml",
        );
      }
    }

    const updateCode = () => {
      const code = pythonGenerator.workspaceToCode(workspace);
      setPython(code);
      const pseudo = pseudoCodeGenerator.workspaceToCode(workspace);
      setPseudo(pseudo);
    };
    workspace.addChangeListener(updateCode);
    updateCode();

    return () => workspace.dispose();
  }, [divRef, level.id]);

  return <div ref={divRef} style={{ position: "absolute", inset: 0 }} />;
}
