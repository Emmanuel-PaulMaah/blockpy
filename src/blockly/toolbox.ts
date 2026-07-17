export function makeToolboxXml(allowed: string[]) {
  const include = (type: string) =>
    allowed.includes(type) ? `<block type="${type}"></block>` : "";
  return `<xml id="toolbox" style="display: none">
    <category name="Logic" colour="#5b80a5">
      ${include("bp_repeat_times")}
    </category>
    <category name="Robot" colour="#a55b80">
      ${include("bp_drive_forward")}
      ${include("bp_deliver_package")}
      ${include("bp_turn_right")}
      ${include("bp_turn_left")}
    </category>
  </xml>`;
}
