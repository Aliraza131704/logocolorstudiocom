import { createServerFn } from "@tanstack/react-start";
import { getRequest } from "@tanstack/react-start/server";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";
import { blogUrls, materiallyEqual, overridePath, overrideUrls, PAGE_PATHS, pageUrls } from "./indexnow-content";
import { parseToolOverrides, TOOL_CONTENT_KEY } from "./tool-overrides";

async function adminOnly(context: { supabase: SupabaseClient<Database>; userId: string }) {
  const { data, error } = await context.supabase.rpc("has_role", { _user_id: context.userId, _role: "admin" });
  if (error || data !== true) throw new Error("Admin access required");
  return context.supabase; // Preserve existing RLS and MFA enforcement; no privileged client.
}
async function notify(urls: string[]) {
  const { submitIndexNow } = await import("./indexnow.server");
  return submitIndexNow(urls, getRequest().url);
}
const postSchema = z.object({
  id: z.string().uuid().optional(), slug: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/).max(120),
  title: z.string().min(1).max(200), excerpt: z.string().max(400), content: z.string().max(500000),
  cover_image: z.string().max(2048), cover_alt: z.string().max(200), category: z.string().max(100),
  tags: z.array(z.string().max(100)).max(100), author: z.string().max(200),
  status: z.enum(["draft", "published"]), published_at: z.string().datetime({ offset: true }),
  seo_title: z.string().max(60), meta_description: z.string().max(160), canonical: z.string().max(2048), og_image: z.string().max(2048),
});

export const savePublicPost = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => postSchema.parse(input))
  .handler(async ({ context, data }) => {
    const sb = await adminOnly(context);
    const { id, ...row } = data;
    let before: Database["public"]["Tables"]["blog_posts"]["Row"] | null = null;
    if (id) {
      const read = await sb.from("blog_posts").select("*").eq("id", id).single();
      if (read.error) throw new Error(read.error.message);
      before = read.data;
    }
    const comparable = (record: typeof row) => ({ ...record, published_at: Date.parse(record.published_at) });
    if (before && materiallyEqual(comparable(Object.fromEntries(Object.keys(row).map(k => [k, before?.[k as keyof typeof before]])) as typeof row), comparable(row))) return { saved: true, indexnow: await notify([]) };
    const next = { ...row, updated_at: new Date().toISOString() };
    const write = id ? await sb.from("blog_posts").update(next).eq("id", id).select("*").single() : await sb.from("blog_posts").insert(next).select("*").single();
    if (write.error) throw new Error(write.error.message);
    return { saved: true, indexnow: await notify(blogUrls(before, write.data)) };
  });

export const deletePublicPost = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => z.object({ id: z.string().uuid() }).parse(input))
  .handler(async ({ context, data }) => {
    const sb = await adminOnly(context);
    const read = await sb.from("blog_posts").select("*").eq("id", data.id).single();
    if (read.error) throw new Error(read.error.message);
    const write = await sb.from("blog_posts").delete().eq("id", data.id);
    if (write.error) throw new Error(write.error.message);
    return { saved: true, indexnow: await notify(blogUrls(read.data, null)) };
  });

export const savePublicPage = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => z.object({ slug: z.string().max(60).refine(s => !!PAGE_PATHS[s]), title: z.string().min(1).max(200), content: z.string().max(500000) }).parse(input))
  .handler(async ({ context, data }) => {
    const sb = await adminOnly(context);
    const read = await sb.from("pages").select("*").eq("slug", data.slug).single();
    if (read.error) throw new Error(read.error.message);
    const urls = pageUrls(read.data, data);
    if (urls.length) {
      const write = await sb.from("pages").update({ ...data, updated_at: new Date().toISOString() }).eq("slug", data.slug);
      if (write.error) throw new Error(write.error.message);
    }
    return { saved: true, indexnow: await notify(urls) };
  });

export const savePublicOverride = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => z.object({ slug: z.string().max(40).refine(s => !!overridePath(s)), entry: z.string().max(120000) }).parse(input))
  .handler(async ({ context, data }) => {
    const sb = await adminOnly(context);
    const read = await sb.from("site_settings").select("value").eq("key", TOOL_CONTENT_KEY).maybeSingle();
    if (read.error) throw new Error(read.error.message);
    const raw = read.data?.value ?? "";
    const all = parseToolOverrides(raw);
    const entry = parseToolOverrides(JSON.stringify({ [data.slug]: JSON.parse(data.entry) }))[data.slug];
    if (entry) all[data.slug] = entry; else delete all[data.slug];
    const next = JSON.stringify(all);
    const urls = overrideUrls(raw, next);
    if (urls.length) {
      const write = await sb.from("site_settings").upsert({ key: TOOL_CONTENT_KEY, value: next, updated_at: new Date().toISOString() });
      if (write.error) throw new Error(write.error.message);
    }
    return { saved: true, indexnow: await notify(urls) };
  });

/** Fixed one-page acceptance action; never accepts arbitrary caller-supplied URLs. */
export const testIndexNowBrandColors = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await adminOnly(context);
    return notify(["https://logocolorstudio.com/brand-colors"]);
  });