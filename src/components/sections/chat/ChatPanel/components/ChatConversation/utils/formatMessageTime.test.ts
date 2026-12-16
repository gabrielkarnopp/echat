import { describe, expect, it } from "vitest";
import { formatMessageTime } from "./formatMessageTime";

describe("formatMessageTime", () => {
  it("formata como HHhMM com zero à esquerda", () => {
    expect(formatMessageTime(new Date(2026, 11, 9, 9, 5).getTime())).toBe("09h05");
    expect(formatMessageTime(new Date(2026, 11, 9, 10, 26).getTime())).toBe("10h26");
  });
});
