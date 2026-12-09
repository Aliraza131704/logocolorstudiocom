import { contrastRatio, hexToHsl } from "./color";

export type Pairing = { color: string; role: string; partner: string; ratio: number; level: "AAA" | "AA" | "Large text only" | "Decorative only" };

export function wcagLevel(ratio: number): Pairing["level"] {
  return ratio >= 7 ? "AAA" : ratio >= 4.5 ? "AA" : ratio >= 3 ? "Large text only" : "Decorative only";
}

/** Suggests a role for each color from its own lightness/saturation, and the most readable partner inside the same set (white/black as fallback). */
export function colorPairings(colors: string[]): Pairing[] {
  const candidates = [...new Set([...colors, "#FFFFFF", "#000000"].map(c => c.toUpperCase()))];
  return colors.map(c => {
    const { s, l } = hexToHsl(c);
    const role = l >= 88 ? "Page background or surface" : l <= 22 ? "Body text or dark section background" : s >= 55 && l >= 35 && l <= 70 ? "Buttons, links and highlights" : l > 60 ? "Cards, borders and soft fills" : "Headings, icons and secondary accents";
    const own = candidates.filter(x => x !== c.toUpperCase());
    const inSet = own.filter(x => colors.some(k => k.toUpperCase() === x));
    const pick = (list: string[]) => list.reduce((best, x) => (contrastRatio(c, x) > contrastRatio(c, best) ? x : best), list[0]);
    let partner = inSet.length ? pick(inSet) : pick(own);
    if (contrastRatio(c, partner) < 4.5) partner = pick(own);
    const ratio = Math.round(contrastRatio(c, partner) * 100) / 100;
    return { color: c, role, partner, ratio, level: wcagLevel(ratio) };
  });
}
