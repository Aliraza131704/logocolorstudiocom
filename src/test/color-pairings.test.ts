import { describe, expect, it } from "vitest";
import { colorPairings, wcagLevel } from "@/lib/color-pairings";

describe("color pairings", () => {
  it("grades WCAG levels at 7, 4.5 and 3", () => {
    expect(wcagLevel(7)).toBe("AAA"); expect(wcagLevel(4.5)).toBe("AA"); expect(wcagLevel(3)).toBe("Large text only"); expect(wcagLevel(2.9)).toBe("Decorative only");
  });
  it("prefers a readable color from the set, else white or black", () => {
    const [light, dark] = colorPairings(["#F5F5F5", "#0F1B3D"]);
    expect(light.partner).toBe("#0F1B3D");
    expect(dark.partner).toBe("#F5F5F5");
    const [mid] = colorPairings(["#777777", "#888888"]);
    expect(["#FFFFFF", "#000000"]).toContain(mid.partner);
  });
});
