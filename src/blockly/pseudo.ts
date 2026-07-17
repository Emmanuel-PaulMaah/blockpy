import * as Blockly from "blockly/core";

class PseudoGenerator {
  wsToCode(workspace: Blockly.Workspace) {
    const blocks = workspace.getTopBlocks(true);
    return blocks.map((b) => this.blockToCode(b, 0)).join("\n");
  }

  blockToCode(block: Blockly.Block, indent: number): string {
    const pad = "  ".repeat(indent);
    let out = "";

    switch (block.type) {
      case "bp_repeat_times": {
        const times = (block.getFieldValue("TIMES") as number) || 1;
        out += `${pad}repeat ${times} times\n`;
        const target = block
          .getInput("DO")
          ?.connection?.targetBlock() as Blockly.Block | null;
        if (target) out += this.blockToCode(target, indent + 1);
        break;
      }
      case "bp_drive_forward":
        out += `${pad}drive forward\n`;
        break;
      case "bp_deliver_package":
        out += `${pad}deliver package\n`;
        break;
      case "bp_turn_right":
        out += `${pad}turn right\n`;
        break;
      case "bp_turn_left":
        out += `${pad}turn left\n`;
        break;
      default:
        out += `${pad}[${block.type}]\n`;
    }

    const next = block.getNextBlock();
    if (next) out += this.blockToCode(next, indent);
    return out;
  }
}

export const pseudoCodeGenerator = {
  workspaceToCode(ws: Blockly.Workspace) {
    const gen = new PseudoGenerator();
    return gen.wsToCode(ws);
  },
};
