import { useEffect, useRef } from "react";
import * as Blockly from "blockly";
import "blockly/blocks";

import type {
  BlocklyBlockLike,
  BlocklyWorkspaceLike,
} from "../blockly/compile-workspace";
import { installCustomBlocks, makeToolboxXml } from "../blockly";
import type { ExerciseDefinition } from "../content/types";
import { useExerciseRuntime } from "../runtime-store";

type Props = {
  exercise: ExerciseDefinition;
};

function getAllowedBlockTypes(exercise: ExerciseDefinition): string[] {
  return exercise.toolbox.categories.flatMap((category) =>
    category.blocks
      .filter((block) => block.enabled !== false)
      .map((block) => block.type),
  );
}

function adaptWorkspace(workspace: Blockly.WorkspaceSvg): BlocklyWorkspaceLike {
  return {
    getTopBlocks(ordered = true) {
      return workspace.getTopBlocks(ordered) as unknown as BlocklyBlockLike[];
    },

    getAllBlocks(ordered = true) {
      return workspace.getAllBlocks(ordered) as unknown as BlocklyBlockLike[];
    },
  };
}

export default function Workspace({ exercise }: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const workspaceRef = useRef<Blockly.WorkspaceSvg | null>(null);

  const runWorkspace = useExerciseRuntime((state) => state.runWorkspace);

  const activeBlockId = useExerciseRuntime((state) => state.activeBlockId);

  useEffect(() => {
    if (!containerRef.current) {
      return;
    }

    installCustomBlocks();

    const allowedBlocks = getAllowedBlockTypes(exercise);

    const workspace = Blockly.inject(containerRef.current, {
      toolbox: makeToolboxXml(allowedBlocks),
      trashcan: true,
      renderer: "zelos",

      scrollbars: true,

      move: {
        scrollbars: true,
        wheel: true,
        drag: true,
      },

      zoom: {
        controls: true,
        wheel: true,
        startScale: 0.9,
        maxScale: 1.4,
        minScale: 0.5,
        scaleSpeed: 1.1,
      },
    });

    workspaceRef.current = workspace;

    const starterWorkspace = exercise.starterWorkspace?.data;

    if (
      exercise.starterWorkspace?.format === "blockly-json" &&
      starterWorkspace
    ) {
      Blockly.serialization.workspaces.load(starterWorkspace, workspace);
    }

    return () => {
      workspaceRef.current = null;
      workspace.dispose();
    };
  }, [exercise]);

  useEffect(() => {
    const workspace = workspaceRef.current;

    if (!workspace) {
      return;
    }

    workspace.highlightBlock(activeBlockId);
  }, [activeBlockId]);

  const handleRun = () => {
    const workspace = workspaceRef.current;

    if (!workspace) {
      return;
    }

    runWorkspace(adaptWorkspace(workspace));
  };

  const handleResetWorkspace = () => {
    const workspace = workspaceRef.current;

    if (!workspace) {
      return;
    }

    workspace.clear();

    const starterWorkspace = exercise.starterWorkspace?.data;

    if (
      exercise.starterWorkspace?.format === "blockly-json" &&
      starterWorkspace
    ) {
      Blockly.serialization.workspaces.load(starterWorkspace, workspace);
    }
  };

  return (
    <div className="workspace-shell">
      <div ref={containerRef} className="workspace-canvas" />

      <div className="workspace-toolbar">
        <button type="button" className="primary-button" onClick={handleRun}>
          Run program
        </button>

        <button type="button" onClick={handleResetWorkspace}>
          Reset blocks
        </button>
      </div>
    </div>
  );
}
