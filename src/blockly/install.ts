import * as Blockly from "blockly";
import * as BlocklyPython from "blockly/python";
const pythonGenerator: any =
  (BlocklyPython as any).pythonGenerator || (BlocklyPython as any).default;

// avoid double-registration during HMR
declare global {
  interface Window {
    __blockpyInstalled?: boolean;
  }
}

export function installCustomBlocks() {
  if (typeof window !== "undefined" && window.__blockpyInstalled) return;
  if (typeof window !== "undefined") window.__blockpyInstalled = true;

  // --- Block definitions ---
  Blockly.Blocks["bp_repeat_times"] = {
    init: function () {
      this.appendDummyInput()
        .appendField("repeat")
        .appendField(new Blockly.FieldNumber(2, 1, 100, 1), "TIMES")
        .appendField("times");
      this.appendStatementInput("DO");
      this.setPreviousStatement(true, null);
      this.setNextStatement(true, null);
      this.setColour(120);
      this.setTooltip("Repeat enclosed steps N times");
    },
  };

  Blockly.Blocks["bp_drive_forward"] = {
    init: function () {
      this.appendDummyInput().appendField("drive forward");
      this.setPreviousStatement(true, null);
      this.setNextStatement(true, null);
      this.setColour(210);
    },
  };

  Blockly.Blocks["bp_deliver_package"] = {
    init: function () {
      this.appendDummyInput().appendField("deliver package");
      this.setPreviousStatement(true, null);
      this.setNextStatement(true, null);
      this.setColour(30);
    },
  };

  Blockly.Blocks["bp_turn_right"] = {
    init: function () {
      this.appendDummyInput().appendField("turn right");
      this.setPreviousStatement(true, null);
      this.setNextStatement(true, null);
      this.setColour(180);
    },
  };

  Blockly.Blocks["bp_turn_left"] = {
    init: function () {
      this.appendDummyInput().appendField("turn left");
      this.setPreviousStatement(true, null);
      this.setNextStatement(true, null);
      this.setColour(180);
    },
  };

  // --- Python generators (REAL newlines, not "\\n") ---
  (pythonGenerator as any).forBlock["bp_repeat_times"] = function (block: any) {
    const times = block.getFieldValue("TIMES") || 1;
    const branch = (pythonGenerator as any).statementToCode(block, "DO");
    return `for _ in range(${times}):\n${branch}`;
  };

  (pythonGenerator as any).forBlock["bp_drive_forward"] = () =>
    "drive_forward()\n";
  (pythonGenerator as any).forBlock["bp_deliver_package"] = () =>
    "deliver_package()\n";
  (pythonGenerator as any).forBlock["bp_turn_right"] = () => "turn_right()\n";
  (pythonGenerator as any).forBlock["bp_turn_left"] = () => "turn_left()\n";
}
