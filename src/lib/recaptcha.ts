import { getRecaptchaSiteKey } from "./forms.functions";

type Grecaptcha = { ready: (cb: () => void) => void; execute: (key: string, o: { action: string }) => Promise<string> };
let loading: Promise<{ g: Grecaptcha; key: string }> | null = null;

function load() {
  if (!loading) {
    loading = getRecaptchaSiteKey().then(({ key }) => new Promise((resolve, reject) => {
      if (!key) return reject(new Error("reCAPTCHA is not configured"));
      const s = document.createElement("script");
      s.src = `https://www.google.com/recaptcha/api.js?render=${encodeURIComponent(key)}`;
      s.async = true;
      s.onload = () => { const g = (window as unknown as { grecaptcha: Grecaptcha }).grecaptcha; g.ready(() => resolve({ g, key })); };
      s.onerror = () => { loading = null; reject(new Error("reCAPTCHA failed to load")); };
      document.head.appendChild(s);
    }));
  }
  return loading;
}

/** Returns a fresh reCAPTCHA v3 token for the given action (browser only). */
export async function recaptchaToken(action: string): Promise<string> {
  const { g, key } = await load();
  return g.execute(key, { action });
}
