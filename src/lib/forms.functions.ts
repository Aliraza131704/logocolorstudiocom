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
  z.object({ kind: z.literal("giveaway"), data: z.object({
    name: z.string().trim().min(1).max(100), email,
    wallet: z.string().trim().regex(/^T[1-9A-HJ-NP-Za-km-z]{33}$|^0x[0-9a-fA-F]{40}$/) }) }),
]);

export const submitForm = createServerFn({ method: "POST" })
  .inputValidator((d) => input.parse(d))
  .handler(async ({ data }): Promise<{ ok: boolean; error?: "captcha" | "duplicate" | "failed" }> => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const table = data.kind === "contact" ? "contact_messages" : data.kind === "subscribe" ? "subscribers" : "giveaway_entries";
    if (data.kind === "giveaway") {
      // One entry per wallet per month, so extra emails cannot add extra chances.
      const month = new Date().toISOString().slice(0, 7);
      const { data: dup, error: dupErr } = await supabaseAdmin.from("giveaway_entries").select("id").eq("month", month).ilike("wallet", data.data.wallet).limit(1);
      if (dupErr) return { ok: false, error: "failed" };
      if (dup?.length) return { ok: false, error: "duplicate" };
    }
    const { error } = await supabaseAdmin.from(table).insert(data.data as never);
    if (error) {
      if (error.code === "23505") return { ok: data.kind === "subscribe", error: "duplicate" };
      console.error("form insert failed", table, error.code);
      return { ok: false, error: "failed" };
    }
    return { ok: true };
  });
