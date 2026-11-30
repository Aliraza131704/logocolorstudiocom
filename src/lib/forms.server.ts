export async function verifyRecaptcha(token: string, action: string): Promise<boolean> {
  const secret = process.env["RECAPTCHA_SECRET_KEY"];
  if (!secret || !token) return false;
  const res = await fetch("https://www.google.com/recaptcha/api/siteverify", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ secret, response: token }),
  });
  if (!res.ok) return false;
  // Visible v2 checkbox: Google returns success only after the visitor passes the challenge.
  void action;
  const j = (await res.json()) as { success?: boolean };
  return j.success === true;
}
