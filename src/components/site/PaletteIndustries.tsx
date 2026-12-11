import { industryFits } from "@/lib/palette-industries";
import { paletteTextColor } from "@/lib/palette-presentation";

type Roles = { light: string; dark: string; accent: string; colors: string[] };

function Mock({ kind, r, name }: { kind: number; r: Roles; name: string }) {
  const t = paletteTextColor;
  if (kind === 0) return (
    <div className="overflow-hidden rounded-lg border" style={{ backgroundColor: r.light, color: t(r.light) }}>
      <div className="flex items-center justify-between px-4 py-2 text-xs" style={{ backgroundColor: r.dark, color: t(r.dark) }}><b>{name}</b><span>Home · About · Contact</span></div>
      <div className="p-4"><p className="text-lg font-bold">Website header</p><p className="mt-1 text-xs">Light surface, dark navigation bar, accent call to action.</p><span className="mt-3 inline-block rounded px-3 py-1 text-xs font-semibold" style={{ backgroundColor: r.accent, color: t(r.accent) }}>Get started</span></div>
    </div>);
  if (kind === 1) return (
    <div className="mx-auto w-40 overflow-hidden rounded-2xl border-4" style={{ borderColor: r.dark, backgroundColor: r.light, color: t(r.light) }}>
      <div className="h-14" style={{ backgroundColor: r.accent }} />
      <div className="space-y-2 p-3 text-xs"><p className="font-bold">Mobile app card</p>{r.colors.slice(0, 3).map(c => <div key={c} className="h-2 rounded" style={{ backgroundColor: c }} />)}<div className="rounded py-1 text-center font-semibold" style={{ backgroundColor: r.dark, color: t(r.dark) }}>Continue</div></div>
    </div>);
  return (
    <div className="flex aspect-[1.75] flex-col justify-between rounded-lg p-4" style={{ backgroundColor: r.dark, color: t(r.dark) }}>
      <div className="flex gap-1">{r.colors.map(c => <span key={c} className="size-3 rounded-full" style={{ backgroundColor: c }} />)}</div>
      <div><p className="font-bold" style={{ color: r.accent }}>{name}</p><p className="text-xs">Business card / packaging label</p></div>
    </div>);
}

export function PaletteIndustries({ colors, name, roles }: { colors: string[]; name: string; roles: { light: string; dark: string; accent: string } }) {
  const fits = industryFits(colors);
  const r = { ...roles, colors };
  return (
    <>
      <section className="mt-10" aria-labelledby="industry-heading">
        <h2 id="industry-heading" className="text-2xl font-bold">Best industries for {name}</h2>
        <p className="mt-2 text-muted-foreground">Ranked from this palette's own hues, saturation, lightness and contrast.</p>
        <div className="mt-4 grid gap-4 md:grid-cols-3">
          {fits.map((f, i) => (
            <div key={f.id} className="rounded-xl border bg-card p-5">
              <p className="text-xs font-semibold text-muted-foreground">#{i + 1} match</p>
              <h3 className="mt-1 text-lg font-semibold">{f.name}</h3>
              <ul className="mt-3 list-disc space-y-1 pl-4 text-sm">{f.reasons.map(x => <li key={x}>{x}</li>)}</ul>
              <p className="mt-3 text-sm"><b>Try it on:</b> {f.examples.join(", ")}.</p>
            </div>))}
        </div>
      </section>
      <section className="mt-10" aria-labelledby="examples-heading">
        <h2 id="examples-heading" className="text-2xl font-bold">Real-world design examples</h2>
        <p className="mt-2 text-muted-foreground">How {name} looks applied to common {fits[0].name.toLowerCase()} designs, using its lightest, darkest and most saturated colors.</p>
        <div className="mt-4 grid items-center gap-6 sm:grid-cols-3">{[0, 1, 2].map(k => <Mock key={k} kind={k} r={r} name={name} />)}</div>
      </section>
    </>
  );
}
