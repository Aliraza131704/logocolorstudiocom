import { describe, expect, it } from "vitest";
import { analyzePalette, similarPalettes } from "@/lib/palette-analysis";
import { contrastRatio } from "@/lib/color";
import { getAllPalettes, getPalette } from "@/lib/palettes";

describe("palette analysis", () => {
  it("finds the exhaustive strongest pair and counts AA pairs using unrounded ratios", () => {
    const palette = getPalette("silent-fable")!;
    const analysis = analyzePalette(palette.colors);
    const expected = Math.max(...palette.colors.flatMap((a, i) => palette.colors.slice(i + 1).map(b => contrastRatio(a, b))));
    expect(analysis.pairs).toHaveLength(10);
    expect(analysis.strongest.ratio).toBeCloseTo(expected, 10);
    expect(analysis.aaPairs.every(pair => pair.ratio >= 4.5)).toBe(true);
    expect(analysis.strongest.a).toBe("#E9FE0F");
    expect(analysis.strongest.b).toBe("#6F2EFD");
  });

  it("uses perceived luminance rather than calling the lowest-HSL color the darkest", () => {
    const analysis = analyzePalette(getPalette("silent-fable")!.colors);
    expect(analysis.dark).not.toBe("#E9FE0F");
    expect(contrastRatio(analysis.dark, "#000000")).toBeLessThanOrEqual(contrastRatio(analysis.light, "#000000"));
  });

  it("discloses when a palette has no internal AA text pair", () => {
    const analysis = analyzePalette(getPalette("coastal-breeze")!.colors);
    expect(analysis.aaPairs).toHaveLength(0);
    expect(analysis.needsNeutralText).toBe(true);
  });

  it("recommends deterministic nearby palettes and excludes identical color sets", () => {
    const all = getAllPalettes();
    const palette = getPalette("royal-dawn")!;
    const similar = similarPalettes(palette, all);
    const sourceKey = [...palette.colors].sort().join("-");
    expect(similar).toHaveLength(6);
    expect(similarPalettes(palette, all)).toEqual(similar);
    expect(similar.every(item => item.tags[0] === palette.tags[0])).toBe(true);
    expect(similar.some(item => [...item.colors].sort().join("-") === sourceKey)).toBe(false);
  });
});
