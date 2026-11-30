import { getRecaptchaSiteKey } from "./forms.functions";

export type Grecaptcha = {
  render: (el: HTMLElement, o: { sitekey: string; callback: (t: string) => void; "expired-callback": () => void; theme?: "light" | "dark" }) => number;
  reset: (id?: number) => void;
};
let loading: Promise<{ g: Grecaptcha; key: string }> | null = null;

/** Loads the visible reCAPTCHA v2 checkbox script once (browser only). */
export function loadRecaptcha() {
  if (!loading) {
    loading = getRecaptchaSiteKey().then(({ key }) => new Promise((resolve, reject) => {
      if (!key) return reject(new Error("reCAPTCHA is not configured"));
      const w = window as unknown as { grecaptcha?: Grecaptcha; __lcsRecaptchaReady?: () => void };
      w.__lcsRecaptchaReady = () => resolve({ g: w.grecaptcha!, key });
      const s = document.createElement("script");
      s.src = "https://www.google.com/recaptcha/api.js?onload=__lcsRecaptchaReady&render=explicit";
      s.async = true;
      s.onerror = () => { loading = null; reject(new Error("reCAPTCHA failed to load")); };
      document.head.appendChild(s);
    }));
  }
  return loading;
}
