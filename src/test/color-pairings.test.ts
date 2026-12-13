import { describe, expect, it } from "vitest";
import { colorPairings, wcagLevel } from "@/lib/color-pairings";
import { getPalette } from "@/lib/palettes";
import { contrastRatio } from "@/lib/color";

describe("color pairings", () => {
  it("grades WCAG levels at 7, 4.5 and 3", () => {
    expect(wcagLevel(7)).toBe("AAA"); expect(wcagLevel(6.999)).toBe("AA");
    expect(wcagLevel(4.5)).toBe("AA"); expect(wcagLevel(4.499)).toBe("Large text only");
    expect(wcagLevel(3)).toBe("Large text only"); expect(wcagLevel(2.999)).toBe("Decorative only");
  });
  it("prefers a readable color from the set, else white or black", () => {
    const [light, dark] = colorPairings(["#F5F5F5", "#0F1B3D"]);
    expect(light.partner).toBe("#0F1B3D");
    expect(dark.partner).toBe("#F5F5F5");
    const [mid] = colorPairings(["#777777", "#888888"]);
    expect(["#FFFFFF", "#000000"]).toContain(mid.partner);
  });
  it("does not round a near-threshold ratio into a false AAA result", () => {
    const rows = colorPairings(getPalette("citrus-spice-553")!.colors);
    const row = rows.find(item => item.color === "#C8881E")!;
    expect(row.ratio).toBeLessThan(7);
    expect(row.ratio).toBe(contrastRatio(row.color, row.partner));
    expect(row.level).toBe("AA");
  });
});
