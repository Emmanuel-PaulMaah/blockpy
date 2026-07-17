import { describe, expect, it } from "vitest";

import { getAppHealth } from "./smoke";

describe("BlockPy foundation", () => {
  it("reports that the application foundation is ready", () => {
    expect(getAppHealth()).toEqual({
      status: "ready",
      app: "blockpy",
    });
  });
});
