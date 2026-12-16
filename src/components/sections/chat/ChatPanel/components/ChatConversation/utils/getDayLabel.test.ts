import { describe, expect, it } from "vitest";
import { getDayKey, getDayLabel } from "./getDayLabel";

const labels = { today: "Hoje", yesterday: "Ontem" };
const now = new Date(2026, 11, 9, 15, 0).getTime();

describe("getDayLabel", () => {
  it("usa Hoje e Ontem", () => {
    expect(getDayLabel(new Date(2026, 11, 9, 8, 0).getTime(), labels, now)).toBe("Hoje");
    expect(getDayLabel(new Date(2026, 11, 8, 23, 59).getTime(), labels, now)).toBe("Ontem");
  });

  it("usa a data por extenso, com o ano só quando não é o atual", () => {
    expect(getDayLabel(new Date(2026, 2, 12).getTime(), labels, now)).toBe("12 de março");
    expect(getDayLabel(new Date(2025, 2, 12).getTime(), labels, now)).toBe("12 de março de 2025");
  });

  it("agrupa mensagens do mesmo dia na mesma chave", () => {
    expect(getDayKey(new Date(2026, 11, 9, 0, 1).getTime())).toBe(getDayKey(new Date(2026, 11, 9, 23, 59).getTime()));
    expect(getDayKey(new Date(2026, 11, 9).getTime())).not.toBe(getDayKey(new Date(2026, 11, 10).getTime()));
  });
});
