import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Link } from "@tanstack/react-router";
import { canTrack, needsAnswer, onConsentChange, readChoice, saveChoices, type Purpose } from "@/lib/consent";

type Consent = { decided: boolean; ads: boolean; analytics: boolean };
const Ctx = createContext<{ consent: Consent; open: () => void }>({
  consent: { decided: false, ads: false, analytics: false },
  open: () => {},
});
const PURPOSES: Purpose[] = ["analytics", "advertising"];

// Microsoft Clarity does not read Google Consent Mode, so it loads only after analytics is allowed.
function loadClarity() {
  const w = window as unknown as Record<string, unknown>;
  if (w["__clarityLoaded"]) return;
  w["__clarityLoaded"] = true;
  (function (c: any, l: Document, a: string, r: string, i: string) {
    c[a] = c[a] || function (...args: unknown[]) { (c[a].q = c[a].q || []).push(args); };
    const t = l.createElement(r) as HTMLScriptElement; t.async = true; t.src = "https://www.clarity.ms/tag/" + i + "?ref=bwt";
    const y = l.getElementsByTagName(r)[0]; y.parentNode?.insertBefore(t, y);
  })(window, document, "clarity", "script", "zop2b1x9qb");
}

export function ConsentProvider({ children }: { children: ReactNode }) {
  const [consent, setConsent] = useState<Consent>({ decided: true, ads: false, analytics: false });
  const [show, setShow] = useState(false);
  const [manage, setManage] = useState(false);
  const [draft, setDraft] = useState({ ads: false, analytics: false });
  const gpc = typeof navigator !== "undefined" && (navigator as unknown as { globalPrivacyControl?: boolean }).globalPrivacyControl === true;

  useEffect(() => {
    const refresh = async () => {
      const [analytics, ads] = await Promise.all([canTrack("analytics"), canTrack("advertising")]);
      setConsent({ decided: readChoice("analytics") !== null && readChoice("advertising") !== null, ads, analytics });
      if (analytics) loadClarity();
    };
    void refresh();
    void needsAnswer(PURPOSES).then((n) => n && setShow(true));
    return onConsentChange(() => void refresh());
  }, []);

  const save = (c: { ads: boolean; analytics: boolean }) => {
    saveChoices({ analytics: c.analytics ? "granted" : "denied", advertising: c.ads ? "granted" : "denied" });
    setShow(false);
    setManage(false);
  };

  return (
    <Ctx.Provider value={{ consent, open: () => { setDraft({ ads: readChoice("advertising") === "granted", analytics: readChoice("analytics") === "granted" }); setShow(true); setManage(true); } }}>
      {children}
      {show && (
        <div role="dialog" aria-label="Cookie consent" className="fixed inset-x-3 bottom-3 z-[60] mx-auto max-w-2xl rounded-2xl glass p-5 shadow-soft sm:inset-x-6">
          <p className="text-sm font-semibold">We value your privacy</p>
          <p className="mt-1 text-sm text-muted-foreground">
            We count visits without identifying you. If you accept, we also measure clicks and other actions and show personalised ads. This helps us improve the site and fund it with advertising. See our{" "}
            <Link to="/privacy-policy" className="underline">Privacy Policy</Link> and <Link to="/cookie-policy" className="underline">Cookie Policy</Link>.
          </p>
          {manage && (
            <div className="mt-4 space-y-3 rounded-xl bg-muted/60 p-4 text-sm">
              <label className="flex items-center justify-between gap-4"><span>Necessary (always on)</span></label>
              <label className="flex items-center justify-between gap-4"><span>Analytics, provided by Lovable and Microsoft Clarity</span><Switch disabled={gpc} checked={!gpc && draft.analytics} onCheckedChange={(v) => setDraft({ ...draft, analytics: v })} aria-label="Analytics cookies" /></label>
              <label className="flex items-center justify-between gap-4"><span>Advertising, provided by Google AdSense</span><Switch disabled={gpc} checked={!gpc && draft.ads} onCheckedChange={(v) => setDraft({ ...draft, ads: v })} aria-label="Advertising cookies" /></label>
            </div>
          )}
          <div className="mt-4 flex flex-wrap gap-2">
            <Button onClick={() => save({ ads: false, analytics: false })}>Reject all</Button>
            <Button onClick={() => save({ ads: true, analytics: true })}>Accept all</Button>
            {manage ? (
              <Button variant="ghost" onClick={() => save(draft)}>Save choices</Button>
            ) : (
              <Button variant="ghost" onClick={() => setManage(true)}>Cookie settings</Button>
            )}
          </div>
        </div>
      )}
    </Ctx.Provider>
  );
}

export const useConsent = () => useContext(Ctx);
