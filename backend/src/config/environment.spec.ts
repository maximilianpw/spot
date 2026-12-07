import { describe, expect, it } from "vite-plus/test";

import { environmentSchema } from "./environment.ts";

describe("environmentSchema", () => {
  it("defaults PORT and HOST when they are unset", () => {
    expect(environmentSchema.parse({})).toEqual({ PORT: 3001, HOST: "0.0.0.0" });
  });

  it("coerces PORT from its string form", () => {
    expect(environmentSchema.parse({ PORT: "4001" }).PORT).toBe(4001);
  });

  it.each(["abc", "0", "65536", "30.5"])("rejects PORT=%s", (port) => {
    expect(environmentSchema.safeParse({ PORT: port }).success).toBe(false);
  });
});
