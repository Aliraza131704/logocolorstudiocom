import { industryFits, type IndustryFit } from "@/lib/palette-industries";
import { paletteTextColor } from "@/lib/palette-presentation";

type Roles = { light: string; dark: string; accent: string; colors: string[] };

const DETAILS: Record<string, { action: string; caption: string }> = {
  health: { action: "Book appointment", caption: "Appointment details and a clear booking action" },
  finance: { action: "View report", caption: "Account summary with readable figures" },
  food: { action: "Order now", caption: "Menu item, price and ordering action" },
  beauty: { action: "Book a session", caption: "Product or appointment card" },
  tech: { action: "Start free", caption: "Product workflow and primary action" },
  eco: { action: "Shop collection", caption: "Product story and materials note" },
  kids: { action: "Start lesson", caption: "Lesson progress and friendly action" },
  gaming: { action: "Play now", caption: "Game or event discovery card" },
  realestate: { action: "View property", caption: "Listing summary and property action" },
  travel: { action: "Check dates", caption: "Destination card and booking action" },
  luxury: { action: "View collection", caption: "Product detail and packaging study" },
  fitness: { action: "Start workout", caption: "Workout summary and tracking action" },
};

function recipe(fit: IndustryFit, r: Roles): string {
  const surface = `Use ${r.light} for the main surface, ${r.dark} for structure and ${r.accent} for emphasis after checking its final text pairing.`;
  const specific: Record<string, string> = {
    health: "Keep appointment details and provider information more prominent than decorative color.",
    finance: "Give figures, table labels and the selected account a clear hierarchy before adding accent fills.",
    food: "Apply the accent to one ordering action rather than every price, label and badge.",
    beauty: "Leave photography room to lead; use the accent for the booking or product action.",
    tech: "Use the accent for the selected navigation item and one primary product action.",
    eco: "Pair the colors with material or sourcing information instead of relying on green cues alone.",
    kids: "Combine the colors with readable instructions, progress text and large touch targets.",
    gaming: "Keep body copy on a verified dark or light surface; reserve bright accents for status and artwork.",
    realestate: "Let property photography lead and keep price, location and availability clearly separated.",
    travel: "Keep dates, destination and price readable before using the accent for booking emphasis.",
    luxury: "Use generous spacing and restrained accents; do not use low contrast to create a premium feel.",
    fitness: "Keep workout figures and controls readable, using the energetic accent for one current state.",
  };
  return `${surface} ${specific[fit.id] ?? "Test the hierarchy with real content before publishing."}`;
}

function Mock({ kind, r, fit }: { kind: number; r: Roles; fit: IndustryFit }) {
  const t = paletteTextColor;
  const details = DETAILS[fit.id] ?? { action: "Learn more", caption: "Content and one clear action" };
  if (kind === 0) return (
    <div className="overflow-hidden rounded-lg border" style={{ backgroundColor: r.light, color: t(r.light) }}>
      <div className="flex items-center justify-between gap-3 px-4 py-2 text-xs" style={{ backgroundColor: r.dark, color: t(r.dark) }}><b>{fit.name}</b><span>Overview · Details · Contact</span></div>
      <div className="p-4"><p className="text-lg font-bold">{fit.examples[0]}</p><p className="mt-1 text-xs">{details.caption}.</p><span className="mt-3 inline-block rounded px-3 py-1 text-xs font-semibold" style={{ backgroundColor: r.accent, color: t(r.accent) }}>{details.action}</span></div>
    </div>);
  if (kind === 1) return (
    <div className="mx-auto w-44 overflow-hidden rounded-2xl border-4" style={{ borderColor: r.dark, backgroundColor: r.light, color: t(r.light) }}>
      <div className="h-14" style={{ backgroundColor: r.accent }} aria-hidden="true" />
      <div className="space-y-2 p-3 text-xs"><p className="font-bold">{fit.examples[1]}</p>{r.colors.slice(0, 3).map(c => <div key={c} className="h-2 rounded" style={{ backgroundColor: c }} aria-hidden="true" />)}<div className="rounded py-1 text-center font-semibold" style={{ backgroundColor: r.dark, color: t(r.dark) }}>{details.action}</div></div>
    </div>);
  return (
    <div className="flex aspect-[1.75] flex-col justify-between rounded-lg p-4" style={{ backgroundColor: r.dark, color: t(r.dark) }}>
      <div className="flex gap-1" aria-hidden="true">{r.colors.map(c => <span key={c} className="size-3 rounded-full" style={{ backgroundColor: c }} />)}</div>
      <div><p className="font-bold">{fit.examples[2]}</p><p className="mt-1 text-xs">{details.caption}</p><span className="mt-3 block h-1 w-16 rounded" style={{ backgroundColor: r.accent }} aria-hidden="true" /></div>
    </div>);
}

export function PaletteIndustries({ colors, name, roles }: { colors: string[]; name: string; roles: { light: string; dark: string; accent: string } }) {
  const fits = industryFits(colors);
  const lead = fits[0];
  const r = { ...roles, colors };
  return (
    <>
      <section className="mt-10" aria-labelledby="industry-heading">
        <h2 id="industry-heading" className="text-2xl font-bold">Industry directions to explore with {name}</h2>
        <p className="mt-2 text-muted-foreground">These heuristic suggestions use hue families, average HSL values and available contrast pairs. They are starting points, not evidence of industry suitability or accessibility.</p>
        <div className="mt-4 grid gap-4 md:grid-cols-3">
          {fits.map(fit => (
            <div key={fit.id} className="rounded-xl border bg-card p-5">
              <h3 className="text-lg font-semibold">{fit.name}</h3>
              <ul className="mt-3 list-disc space-y-1 pl-4 text-sm">{fit.reasons.map(reason => <li key={reason}>{reason}</li>)}</ul>
              <p className="mt-3 text-sm"><b>Apply it:</b> {recipe(fit, r)}</p>
              <p className="mt-3 text-sm"><b>Example formats:</b> {fit.examples.join(", ")}.</p>
            </div>))}
        </div>
      </section>
      <section className="mt-10" aria-labelledby="examples-heading">
        <h2 id="examples-heading" className="text-2xl font-bold">Illustrative {lead.name.toLowerCase()} mockups</h2>
        <p className="mt-2 text-muted-foreground">Three original layout studies using {name}. These are not published brand examples or complete accessibility demonstrations.</p>
        <div className="mt-4 grid items-center gap-6 sm:grid-cols-3">{[0, 1, 2].map(kind => <Mock key={kind} kind={kind} r={r} fit={lead} />)}</div>
        <p className="mt-4 text-xs text-muted-foreground">Surface {r.light}, structure {r.dark}, accent {r.accent}. Text colors are selected independently for readability and may be neutral values outside this palette. Verify controls, focus states and final content separately.</p>
      </section>
    </>
  );
}
