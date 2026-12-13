import { contrastRatio, hexToHsl } from "./color";
import type { Palette } from "./palettes";

export type ContrastPair = { a: string; b: string; ratio: number };

export type PaletteAnalysis = {
  dark: string;
  light: string;
  accent: string;
  strongest: ContrastPair;
  pairs: ContrastPair[];
  aaPairs: ContrastPair[];
  aaaPairs: ContrastPair[];
  needsNeutralText: boolean;
};

/** Measures presentation traits only; it never changes palette colors, order or slugs. */
export function analyzePalette(colors: string[]): PaletteAnalysis {
  if (colors.length < 2) throw new Error("A palette needs at least two colors for contrast analysis");

  // Contrast against black is monotonic with relative luminance. This gives a
  // more useful perceived order than rounded HSL lightness for text roles.
  const ordered = [...colors].sort((a, b) => contrastRatio(a, "#000000") - contrastRatio(b, "#000000"));
  const pairs: ContrastPair[] = [];
  for (let i = 0; i < colors.length; i++) {
    for (let j = i + 1; j < colors.length; j++) {
      const a = colors[i];
      const b = colors[j];
      pairs.push({ a, b, ratio: contrastRatio(a, b) });
    }
  }
  const strongest = pairs.reduce((best, pair) => pair.ratio > best.ratio ? pair : best, pairs[0]);
  return {
    dark: ordered[0],
    light: ordered[ordered.length - 1],
    accent: [...colors].sort((a, b) => hexToHsl(b).s - hexToHsl(a).s)[0],
    strongest,
    pairs,
    aaPairs: pairs.filter(pair => pair.ratio >= 4.5),
    aaaPairs: pairs.filter(pair => pair.ratio >= 7),
    needsNeutralText: strongest.ratio < 4.5,
  };
}

const paletteKey = (p: Palette) => [...p.colors].map(c => c.toUpperCase()).sort().join("-");
const hueDistance = (a: number, b: number) => Math.min(Math.abs(a - b), 360 - Math.abs(a - b)) / 180;

/**
 * Finds visually nearby palettes using hue, saturation, lightness and measured
 * contrast. Identical color sets are excluded rather than presented as new ideas.
 */
export function similarPalettes(palette: Palette, all: Palette[], limit = 6): Palette[] {
  const sourceHsl = palette.colors.map(hexToHsl);
  const sourceAnalysis = analyzePalette(palette.colors);
  const key = paletteKey(palette);
  return all
    .filter(candidate => candidate.slug !== palette.slug && candidate.tags[0] === palette.tags[0] && paletteKey(candidate) !== key)
    .map(candidate => {
      const hsl = candidate.colors.map(hexToHsl);
      const colorDistance = sourceHsl.reduce((sum, a, index) => {
        const b = hsl[index];
        return sum + hueDistance(a.h, b.h) * 0.45 + Math.abs(a.s - b.s) / 100 * 0.2 + Math.abs(a.l - b.l) / 100 * 0.35;
      }, 0) / sourceHsl.length;
      const contrastDistance = Math.abs(sourceAnalysis.strongest.ratio - analyzePalette(candidate.colors).strongest.ratio) / 21;
      return { candidate, distance: colorDistance + contrastDistance * 0.15 };
    })
    .sort((a, b) => a.distance - b.distance || a.candidate.slug.localeCompare(b.candidate.slug))
    .slice(0, limit)
    .map(item => item.candidate);
}
