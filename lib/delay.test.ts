import { describe, expect, it } from "vitest";
import { delayMinutes } from "./delay";

const at = (h: number, m: number) => new Date(2026, 11, 22, h, m, 30).getTime();

describe("delayMinutes", () => {
  it("conta ritardo e anticipo anche a cavallo della mezzanotte", () => {
    expect(delayMinutes({ pickupTime: "07:15", recoveredAt: at(7, 25) })).toBe(10);
    expect(delayMinutes({ pickupTime: "07:15", recoveredAt: at(7, 5) })).toBe(-10);
    expect(delayMinutes({ pickupTime: "23:50", recoveredAt: at(0, 10) })).toBe(20);
    expect(delayMinutes({ pickupTime: "00:10", recoveredAt: at(23, 50) })).toBe(-20);
    expect(delayMinutes({ pickupTime: "07:15" })).toBeUndefined();
  });
});
