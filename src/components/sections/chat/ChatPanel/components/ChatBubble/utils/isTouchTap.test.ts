import { describe, expect, it } from "vitest";
import { isTouchTap } from "./isTouchTap";

describe("isTouchTap", () => {
  it("reconhece toque em notebook touch (hover disponível)", () => {
    expect(isTouchTap("touch", false)).toBe(true);
    expect(isTouchTap("pen", false)).toBe(true);
  });
  it("reconhece aparelho sem hover mesmo sem pointerType", () => {
    expect(isTouchTap(undefined, true)).toBe(true);
    expect(isTouchTap("", true)).toBe(true);
  });
  it("não trata clique de mouse como toque", () => {
    expect(isTouchTap("mouse", false)).toBe(false);
    expect(isTouchTap(undefined, false)).toBe(false);
  });
});
