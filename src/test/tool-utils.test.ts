import { beforeEach, describe, expect, it, vi } from "vitest";
import { loadFavoritePalettes, loadPalette, savePalette, validPalette } from "@/components/site/tool-parts";
import { exportPalette } from "@/lib/color";

describe("palette storage and exports", () => {
  beforeEach(() => localStorage.clear());

  it("rejects corrupt or wrongly shaped stored palettes", () => {
    localStorage.setItem("lcs-current-palette", "{broken");
    expect(loadPalette()).toBeNull();
    for (const value of [null, {}, "red", [], ["red"], ["#fff"], ["#FFFFFF", 3], Array.from({ length: 11 }, () => "#FFFFFF")]) {
      expect(validPalette(value)).toBe(false);
    }
    expect(validPalette(["#FFFFFF", "#0F1B3D"])).toBe(true);
  });

  it("keeps saving usable when old JSON is corrupt or browser storage rejects writes", () => {
    localStorage.setItem("lcs-current-palette", "{broken");
    expect(() => savePalette(["#FF0000"])).not.toThrow();
    expect(loadPalette()).toEqual(["#FF0000"]);
    const spy = vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => { throw new Error("denied"); });
    expect(() => savePalette(["#00FF00"])).not.toThrow();
    spy.mockRestore();
  });

  it("filters malformed favorites instead of crashing the generator", () => {
    localStorage.setItem("lcs-favs", JSON.stringify([["#FF0000", "#00FF00"], ["bad"], null, { colors: ["#FFFFFF"] }]));
    expect(loadFavoritePalettes()).toEqual([["#FF0000", "#00FF00"]]);
    localStorage.setItem("lcs-favs", "not json");
    expect(loadFavoritePalettes()).toEqual([]);
  });

  it("quotes Tailwind token prefixes so hyphens and leading numbers produce valid JavaScript", () => {
    for (const name of ["foo-bar", "123brand"]) {
      const code = exportPalette(["#FF0000"], "tailwind", name);
      expect(code).toContain(`${JSON.stringify(name)}: {`);
      expect(() => new Function("module", code)).not.toThrow();
    }
  });
});
