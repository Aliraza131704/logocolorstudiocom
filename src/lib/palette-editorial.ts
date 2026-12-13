import { getAllPalettes, PALETTE_TAGS, type Palette } from "./palettes";
import { analyzePalette } from "./palette-analysis";

const featured = PALETTE_TAGS.flatMap(tag => getAllPalettes().filter(p => p.tags[0] === tag && !/-\d+$/.test(p.slug)).slice(0, 15));
const featuredSlugs = new Set(featured.map(p => p.slug));
// Featured selection: 15 per tag, base names only. Drives the homepage strip,
// gallery copy and which palettes have generated share images. All 1,000
// palettes are indexable and listed in the sitemap; slugs never change.
export const getFeaturedPalettes = () => featured;
export const getIndexablePalettes = () => getAllPalettes();
export const isIndexablePalette = (_slug: string) => true;
export const hasPaletteShareImage = (slug: string) => featuredSlugs.has(slug);
const styles: Record<string, { mood: string; uses: string[] }> = {
  Pastel: { mood: "soft and airy", uses: ["Wellness booking website", "Illustrator portfolio", "Children’s stationery brand"] },
  Dark: { mood: "quiet and atmospheric", uses: ["Music editorial website", "Photography portfolio", "Developer dashboard"] },
  Vibrant: { mood: "energetic and expressive", uses: ["Creative studio website", "Festival identity", "Fitness app"] },
  Retro: { mood: "nostalgic and grounded", uses: ["Independent restaurant brand", "Record store website", "Vintage clothing shop"] },
  Gradient: { mood: "flowing and cohesive", uses: ["Digital product landing page", "Event poster", "Creative portfolio"] },
  Neon: { mood: "electric and high-impact", uses: ["Gaming event website", "Nightlife poster", "Interactive music player"] },
  Earth: { mood: "organic and understated", uses: ["Outdoor equipment brand", "Local garden centre", "Ceramics portfolio"] },
  Warm: { mood: "welcoming and sunlit", uses: ["Bakery website", "Travel journal", "Community event brand"] },
  Cool: { mood: "composed and spacious", uses: ["SaaS landing page", "Architecture portfolio", "Coastal accommodation website"] },
  Brand: { mood: "confident and structured", uses: ["Business identity", "Product onboarding", "Professional services website"] },
};
export function paletteEditorial(p: Palette) {
  const style = styles[p.tags[0]] ?? styles.Brand;
  const analysis = analyzePalette(p.colors);
  const { dark, light, accent, strongest } = analysis;
  const limitation = analysis.needsNeutralText
    ? "No two colors in this set meet 4.5:1 for normal text. Use them for surfaces and decoration, and add a separately verified neutral for readable copy."
    : "Saturation identifies a possible accent, not a readable button or link by itself. Check every final foreground and background pair, including hover and focus states.";
  const guidance = analysis.needsNeutralText
    ? `Start with ${light} as a decorative surface and keep body copy in an external neutral. Do not place small text in ${accent} merely because it is the most saturated color.`
    : `Start with ${light} as a candidate surface and ${dark} as a candidate text color, then confirm their exact pairing below. Reserve ${accent} for emphasis after checking it on the final control background.`;
  return {
    description: `${p.name} is a five-color palette with an impression described as ${style.mood}: ${p.colors.join(", ")}. Its strongest internal pair is ${strongest.a} with ${strongest.b} at ${strongest.ratio.toFixed(2)}:1. ${analysis.aaPairs.length} of ${analysis.pairs.length} unique pairs meet the 4.5:1 threshold for normal text.`,
    guidance,
    limitation,
    uses: style.uses,
    dark,
    light,
    accent,
  };
}