import { describe, expect, it } from "vitest";
import { csvCell } from "@/lib/csv";

describe("admin spreadsheet exports", () => {
  it.each(["=1+1", "+SUM(A1:A2)", "-1+2", "@SUM(A1:A2)", "  =1+1", "\t=1+1", "\r=1+1", "\n=1+1"])("neutralizes the formula value %j", (value) => {
    expect(csvCell(value)).toBe(`"'${value}"`);
  });

  it("preserves normal tool names and counts", () => {
    expect(csvCell("CMS Detector")).toBe('"CMS Detector"');
    expect(csvCell(42)).toBe('"42"');
  });

  it("escapes quotes so values cannot break into another cell", () => {
    expect(csvCell('Tool",=1+1')).toBe('"Tool"",=1+1"');
  });
});