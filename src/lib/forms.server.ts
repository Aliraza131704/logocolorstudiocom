export async function verifyRecaptcha(token: string, action: string): Promise<boolean> {
  const secret = process.env["RECAPTCHA_SECRET_KEY"];
  if (!secret || !token) return false;
  const res = await fetch("https://www.google.com/recaptcha/api/siteverify", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ secret, response: token }),
  });
  if (!res.ok) return false;
  const j = (await res.json()) as { success?: boolean; score?: number; action?: string };
  return j.success === true && (j.score ?? 0) >= 0.5 && j.action === action;
}
