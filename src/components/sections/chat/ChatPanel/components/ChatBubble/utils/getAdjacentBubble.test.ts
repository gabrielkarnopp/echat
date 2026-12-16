import { describe, expect, it } from "vitest";
import { getAdjacentIndex } from "./getAdjacentBubble";

describe("getAdjacentIndex", () => {
  it("anda uma mensagem por vez e respeita os limites", () => {
    expect(getAdjacentIndex("ArrowUp", 3, 10)).toBe(2);
    expect(getAdjacentIndex("ArrowUp", 0, 10)).toBe(0);
    expect(getAdjacentIndex("ArrowDown", 3, 10)).toBe(4);
    expect(getAdjacentIndex("ArrowDown", 9, 10)).toBe(9);
  });
  it("Home e End vão às pontas", () => {
    expect(getAdjacentIndex("Home", 5, 10)).toBe(0);
    expect(getAdjacentIndex("End", 5, 10)).toBe(9);
  });
  it("ignora outras teclas e listas vazias", () => {
    expect(getAdjacentIndex("a", 1, 10)).toBeNull();
    expect(getAdjacentIndex("ArrowUp", 0, 0)).toBeNull();
    expect(getAdjacentIndex("ArrowUp", -1, 5)).toBeNull();
  });
});
