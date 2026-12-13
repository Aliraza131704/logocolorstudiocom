import { contrastRatio, hexToHsl } from "./color";

/** Palette traits measured from the colors themselves. */
export type Traits = { lightness: number; saturation: number; hues: Set<string>; spread: number; maxContrast: number; dark: boolean; light: boolean };
export type IndustryFit = { id: string; name: string; score: number; reasons: string[]; examples: string[] };

const hueFamily = (h: number, s: number) =>
  s < 15 ? "neutral" : h < 15 || h >= 345 ? "red" : h < 45 ? "orange" : h < 70 ? "yellow" : h < 160 ? "green" : h < 195 ? "teal" : h < 250 ? "blue" : h < 290 ? "purple" : "pink";

export function paletteTraits(colors: string[]): Traits {
  const hsl = colors.map(hexToHsl);
  const avg = (k: "s" | "l") => hsl.reduce((a, c) => a + c[k], 0) / hsl.length;
  const hues = new Set(hsl.map(c => hueFamily(c.h, c.s)));
  const lightness = avg("l");
  return {
    lightness, saturation: avg("s"), hues, spread: hues.size,
    maxContrast: Math.max(...colors.flatMap(a => colors.map(b => contrastRatio(a, b)))),
    dark: lightness < 35, light: lightness > 70,
  };
}

type Rule = { id: string; name: string; hues: string[]; test: (t: Traits) => [boolean, string][]; examples: string[] };

const RULES: Rule[] = [
  { id: "health", name: "Healthcare and wellness", hues: ["blue", "teal", "green"], examples: ["Clinic appointment website", "Telehealth app screens", "Pharmacy packaging labels"],
    test: t => [[t.saturation < 65, "calm, moderate saturation feels trustworthy rather than loud"], [t.lightness > 50, "light overall tones keep screens clean and clinical"]] },
  { id: "finance", name: "Finance and fintech", hues: ["blue", "neutral", "teal"], examples: ["Banking dashboard", "Investment app onboarding", "Annual report charts"],
    test: t => [[t.saturation < 55, "restrained saturation signals stability"], [t.maxContrast >= 7, "at least one pair reaches 7:1 for normal text; every other combination still needs checking"]] },
  { id: "food", name: "Food and restaurants", hues: ["red", "orange", "yellow"], examples: ["Restaurant menu and ordering site", "Delivery app promo banners", "Takeaway packaging"],
    test: t => [[t.saturation > 60, "high saturation reads as appetising and energetic"], [!t.dark, "it stays bright enough for food photography to pop"]] },
  { id: "beauty", name: "Fashion and beauty", hues: ["pink", "purple", "red"], examples: ["Cosmetics product pages", "Salon booking app", "Lookbook and social campaign posts"],
    test: t => [[t.light || t.dark, "pastel or deep tones give an editorial, premium feel"], [t.spread <= 3, "a focused hue range keeps product shots consistent"]] },
  { id: "tech", name: "Technology and SaaS", hues: ["blue", "purple", "teal"], examples: ["SaaS landing page", "Product dashboard UI", "Developer documentation site"],
    test: t => [[t.saturation > 55, "saturated accents make buttons and charts stand out"], [t.maxContrast >= 4.5, "it has at least one AA text pair for interface copy"]] },
  { id: "eco", name: "Sustainability and outdoors", hues: ["green", "yellow", "orange", "neutral"], examples: ["Eco brand storefront", "Outdoor gear catalogue", "Recycled packaging and tags"],
    test: t => [[t.saturation < 60, "muted, natural saturation feels organic"], [t.lightness > 30 && t.lightness < 70, "mid-range lightness matches natural materials"]] },
  { id: "kids", name: "Kids and education", hues: ["yellow", "orange", "green", "blue", "pink"], examples: ["Learning app screens", "Classroom posters", "Toy packaging"],
    test: t => [[t.spread >= 4, `${t.spread} different hue families make it playful`], [t.saturation > 60, "bright saturation feels friendly and lively"]] },
  { id: "gaming", name: "Gaming and entertainment", hues: ["purple", "pink", "blue", "teal"], examples: ["Game launcher UI", "Streaming overlays", "Event and festival posters"],
    test: t => [[t.dark, "a dark base is one possible direction for entertainment interfaces; test it in the intended viewing conditions"], [t.saturation > 65, "intense accents work like glowing highlights"]] },
  { id: "realestate", name: "Real estate and interiors", hues: ["neutral", "orange", "yellow", "green"], examples: ["Property listing website", "Interior studio portfolio", "Brochures and sign boards"],
    test: t => [[t.saturation < 45, "low saturation lets photos of spaces lead"], [t.spread <= 3, "a narrow hue range feels cohesive and calm"]] },
  { id: "travel", name: "Travel and hospitality", hues: ["teal", "blue", "orange", "yellow"], examples: ["Hotel booking site", "Travel itinerary app", "Resort signage and brochures"],
    test: t => [[t.hues.has("teal") || t.hues.has("blue"), "sea and sky hues suggest destinations"], [t.lightness > 45, "it is light enough for airy, open layouts"]] },
  { id: "luxury", name: "Luxury and premium goods", hues: ["neutral", "yellow", "purple", "orange"], examples: ["Jewellery product pages", "Premium packaging", "Invitation and event stationery"],
    test: t => [[t.dark, "deep tones read as exclusive"], [t.saturation < 50, "restrained color keeps it understated"]] },
  { id: "fitness", name: "Fitness and sports", hues: ["red", "orange", "yellow", "blue"], examples: ["Gym membership site", "Workout tracker app", "Team kits and event banners"],
    test: t => [[t.saturation > 70, "very saturated colors convey energy"], [t.maxContrast >= 7, "strong contrast works for bold, fast-read graphics"]] },
];

/** Ranks industries by how well this palette's own hues, saturation, lightness and contrast fit them. */
export function industryFits(colors: string[], limit = 3): IndustryFit[] {
  const t = paletteTraits(colors);
  const families = colors.map(c => { const h = hexToHsl(c); return hueFamily(h.h, h.s); });
  return RULES.map(r => {
    const matched = families.filter(f => r.hues.includes(f)).length;
    const checks = r.test(t);
    const passed = checks.filter(([ok]) => ok).map(([, why]) => why);
    const reasons = [matched
      ? `${matched} of ${colors.length} colors fall in this direction's editorial hue range (${[...new Set(families.filter(f => r.hues.includes(f)))].join(", ")})`
      : "No colors fall in this direction's editorial hue range, so treat it as an experiment rather than a natural match",
      ...passed];
    return { id: r.id, name: r.name, score: matched / colors.length * 2 + passed.length, reasons, examples: r.examples };
  }).sort((a, b) => b.score - a.score).slice(0, limit);
}
