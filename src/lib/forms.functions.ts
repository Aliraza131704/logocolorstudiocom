import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

export const getRecaptchaSiteKey = createServerFn({ method: "GET" }).handler(async () => ({
  key: process.env["RECAPTCHA_SITE_KEY"] ?? "",
}));

const email = z.string().trim().toLowerCase().email().max(255);
const input = z.discriminatedUnion("kind", [
  z.object({ kind: z.literal("contact"), data: z.object({
    name: z.string().trim().min(1).max(100), email, subject: z.string().trim().max(200), message: z.string().trim().min(10).max(5000) }) }),
  z.object({ kind: z.literal("subscribe"), data: z.object({ email }) }),
]);

export const submitForm = createServerFn({ method: "POST" })
  .inputValidator((d) => input.parse(d))
  .handler(async ({ data }): Promise<{ ok: boolean; error?: "captcha" | "duplicate" | "failed" }> => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const table = data.kind === "contact" ? "contact_messages" : "subscribers";
    const { error } = await supabaseAdmin.from(table).insert(data.data as never);
    if (error) {
      if (error.code === "23505") return { ok: data.kind === "subscribe", error: "duplicate" };
      console.error("form insert failed", table, error.code);
      return { ok: false, error: "failed" };
    }
    return { ok: true };
  });
