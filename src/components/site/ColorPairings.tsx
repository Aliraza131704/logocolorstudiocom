import { colorPairings } from "@/lib/color-pairings";

export function ColorPairings({ colors, name }: { colors: string[]; name: string }) {
  const rows = colorPairings(colors);
  return (
    <section className="mt-10" aria-labelledby="pairings-heading">
      <h2 id="pairings-heading" className="text-2xl font-bold">Recommended roles and readable pairings for {name}</h2>
      <p className="mt-2 text-muted-foreground">Each role is suggested from the color's own lightness and saturation. The text pairing is the most readable partner, preferring colors from this set and falling back to white or black only when no set color reaches 4.5:1.</p>
      <div className="mt-4 overflow-x-auto"><table className="w-full text-left text-sm"><thead><tr className="border-b"><th className="p-3">Color</th><th className="p-3">Suggested role</th><th className="p-3">Text on it</th><th className="p-3">Contrast</th></tr></thead>
        <tbody>{rows.map(r => <tr key={r.color} className="border-b"><th className="p-3 font-mono"><span className="mr-2 inline-block size-4 border align-middle" style={{ backgroundColor: r.color }} />{r.color}</th><td className="p-3">{r.role}</td><td className="p-3"><span className="rounded px-2 py-1 font-mono" style={{ backgroundColor: r.color, color: r.partner }}>{r.partner}</span></td><td className="p-3">{[3, 4.5, 7].some(threshold => Math.abs(r.ratio - threshold) < 0.05) ? r.ratio.toFixed(3) : r.ratio.toFixed(2)}:1 · {r.level}</td></tr>)}</tbody></table></div>
    </section>
  );
}
