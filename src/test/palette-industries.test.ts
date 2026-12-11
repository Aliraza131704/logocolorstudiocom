import { describe, expect, it } from "vitest";
import { industryFits } from "@/lib/palette-industries";

describe("palette industry recommendations", () => {
  it("ranks warm saturated palettes for food or fitness", () => {
    expect(["food", "fitness"]).toContain(industryFits(["#E63B2E", "#F7931E", "#FFC93C", "#FF6B35", "#D7263D"])[0].id);
  });
  it("ranks dark muted blues for finance or luxury", () => {
    expect(["finance", "luxury"]).toContain(industryFits(["#0F1B3D", "#1E2E5C", "#2C3E6B", "#3A4A73", "#E8ECF4"])[0].id);
  });
  it("gives three recommendations with reasons", () => {
    const f = industryFits(["#A8E6CF", "#DCEDC1", "#FFD3B6", "#FFAAA5", "#FF8B94"]);
    expect(f).toHaveLength(3); f.forEach(x => expect(x.reasons.length).toBeGreaterThan(0));
  });
});
