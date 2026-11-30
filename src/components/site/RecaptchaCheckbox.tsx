import { useEffect, useRef, useState } from "react";
import { loadRecaptcha, type Grecaptcha } from "@/lib/recaptcha";

/** Visible "I'm not a robot" checkbox. Change resetKey to clear it after a submit. */
export function RecaptchaCheckbox({ onToken, resetKey }: { onToken: (t: string) => void; resetKey: number }) {
  const box = useRef<HTMLDivElement>(null);
  const widget = useRef<{ g: Grecaptcha; id: number } | null>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    let off = false;
    loadRecaptcha().then(({ g, key }) => {
      if (off || !box.current || widget.current) return;
      const dark = document.documentElement.classList.contains("dark");
      const id = g.render(box.current, { sitekey: key, theme: dark ? "dark" : "light", callback: onToken, "expired-callback": () => onToken("") });
      widget.current = { g, id };
    }).catch(() => setFailed(true));
    return () => { off = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => { if (resetKey && widget.current) { widget.current.g.reset(widget.current.id); onToken(""); } }, [resetKey]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <div className="notranslate min-h-[78px]">
      <div ref={box} />
      {failed && <p className="text-sm text-destructive">Spam check could not load. Please refresh the page.</p>}
    </div>
  );
}
