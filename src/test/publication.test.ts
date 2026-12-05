import { beforeEach, afterEach, describe, expect, it, vi } from "vitest";
import { readFileSync } from "node:fs";

const state = vi.hoisted(() => ({ context: null as any, origin: "https://logocolorstudio.com/admin" }));
vi.mock("@tanstack/react-start", () => ({
  createServerFn: () => {
    let validate = (v: unknown) => v;
    let protectedCall = false;
    const builder = {
      middleware: (items: unknown[]) => { protectedCall = items.length > 0; return builder; },
      inputValidator: (fn: typeof validate) => { validate = fn; return builder; },
      handler: (handler: (input: any) => unknown) => async (input: any = {}) => {
        if (!protectedCall || !state.context?.userId) throw new Error("Unauthenticated");
        return handler({ context: state.context, data: validate(input.data) });
      },
    };
    return builder;
  },
}));
vi.mock("@tanstack/react-start/server", () => ({ getRequest: () => new Request(state.origin) }));
vi.mock("@/integrations/supabase/auth-middleware", () => ({ requireSupabaseAuth: {} }));
import { savePublicPost, deletePublicPost, savePublicPage, savePublicOverride, testIndexNowBrandColors } from "@/lib/publication.functions";

const id = "a93730b1-10a0-4b6d-8d65-73a769eb9b03";
const post = { slug: "indexnow-test", title: "IndexNow test", excerpt: "Excerpt", content: "<p>Test content</p>", cover_image: "", cover_alt: "", category: "Guides", tags: [], author: "Ali Raza", status: "published", published_at: "2026-01-01T00:00:00.000Z", seo_title: "", meta_description: "", canonical: "", og_image: "" };
const key = readFileSync("public/indexnow.txt", "utf8");
let store: Record<string, any>;
let writes: number;
let send: ReturnType<typeof vi.fn<typeof fetch>>;

class Query {
  operation = "read";
  row: any;
  constructor(public table: string) {}
  select() { return this; }
  eq() { return this; }
  insert(row: any) { this.operation = "insert"; this.row = row; return this; }
  update(row: any) { this.operation = "update"; this.row = row; return this; }
  upsert(row: any) { this.operation = "upsert"; this.row = row; return this; }
  delete() { this.operation = "delete"; return this; }
  execute() {
    if (this.operation !== "read") {
      writes++;
      if (this.operation === "delete") store[this.table] = null;
      else store[this.table] = { ...(this.operation === "update" ? store[this.table] : { id }), ...this.row };
    }
    return { data: store[this.table] ?? null, error: null };
  }
  async single() { return this.execute(); }
  async maybeSingle() { return this.execute(); }
  then(resolve: (value: any) => unknown, reject: (error: unknown) => unknown) { return Promise.resolve(this.execute()).then(resolve, reject); }
}
beforeEach(() => {
  store = {}; writes = 0; state.origin = "https://logocolorstudio.com/admin";
  state.context = { userId: id, supabase: { rpc: vi.fn().mockResolvedValue({ data: true, error: null }), from: (table: string) => new Query(table) } };
  send = vi.fn<typeof fetch>().mockImplementation(async (_url, init) => init?.method === "POST" ? new Response(null, { status: 202 }) : new Response(key));
  vi.stubGlobal("fetch", send);
});
afterEach(() => vi.unstubAllGlobals());
const submitted = () => send.mock.calls.filter(([, init]) => init?.method === "POST").map(([, init]) => JSON.parse(String(init?.body)).urlList);

describe("authenticated publication pipeline with mocked backend and IndexNow", () => {
  it("saves public creation first, then sends affected URLs", async () => {
    await savePublicPost({ data: post as any });
    expect(store['blog_posts']?.title).toBe("IndexNow test");
    expect(submitted()).toEqual([["https://logocolorstudio.com/blog/indexnow-test", "https://logocolorstudio.com/blog"]]);
  });
  it("sends a material update but ignores a subsequent unchanged save", async () => {
    store['blog_posts'] = { ...post, id };
    await savePublicPost({ data: { ...post, id, title: "Changed" } as any });
    await savePublicPost({ data: { ...post, id, title: "Changed" } as any });
    expect(writes).toBe(1); expect(submitted()).toHaveLength(1);
  });
  it("sends old and new paths after a rename", async () => {
    store['blog_posts'] = { ...post, id };
    await savePublicPost({ data: { ...post, id, slug: "new-name" } as any });
    expect(submitted()).toEqual([["https://logocolorstudio.com/blog/indexnow-test", "https://logocolorstudio.com/blog/new-name", "https://logocolorstudio.com/blog"]]);
  });
  it("accepts existing database timestamp offsets without treating equivalent dates as edits", async () => {
    store['blog_posts'] = { ...post, id, published_at: "2026-01-01T00:00:00+00:00" };
    await savePublicPost({ data: { ...post, id, published_at: "2026-01-01T00:00:00+00:00" } as any });
    await savePublicPost({ data: { ...post, id } as any });
    expect(writes).toBe(0); expect(send).not.toHaveBeenCalled();
  });
  it("sends removal when a published post becomes a draft", async () => {
    store['blog_posts'] = { ...post, id };
    await savePublicPost({ data: { ...post, id, status: "draft" } as any });
    expect(submitted()).toEqual([["https://logocolorstudio.com/blog/indexnow-test", "https://logocolorstudio.com/blog"]]);
    expect(store['blog_posts']?.status).toBe("draft");
  });
  it("sends deletion only after the record is removed", async () => {
    store['blog_posts'] = { ...post, id };
    await deletePublicPost({ data: { id } });
    expect(store['blog_posts']).toBeNull(); expect(submitted()).toHaveLength(1);
  });
  it("never sends a draft creation/update/deletion", async () => {
    await savePublicPost({ data: { ...post, status: "draft" } as any });
    await savePublicPost({ data: { ...post, id, status: "draft", title: "Updated draft" } as any });
    await deletePublicPost({ data: { id } });
    expect(send).not.toHaveBeenCalled();
  });
  it("keeps preview public-content saves out of live IndexNow", async () => {
    state.origin = "http://localhost:8080/admin";
    await savePublicPost({ data: post as any });
    expect(writes).toBe(1); expect(send).not.toHaveBeenCalled();
  });
  it("preserves publishing on an IndexNow HTTP outage", async () => {
    send.mockImplementation(async (_url, init) => init?.method === "POST" ? new Response(null, { status: 503 }) : new Response(key));
    const result = await savePublicPost({ data: post as any });
    expect(result.saved).toBe(true); expect(result.indexnow.status).toBe(503); expect(store['blog_posts']?.slug).toBe("indexnow-test");
  });
  it("preserves publishing on an IndexNow network outage", async () => {
    send.mockRejectedValue(new Error("Outage"));
    const result = await savePublicPost({ data: post as any });
    expect(result.saved).toBe(true); expect(result.indexnow.outcome).toBe("failed"); expect(writes).toBe(1);
  });
  it("sends only the canonical managed page after an edit", async () => {
    store['pages'] = { slug: "privacy", title: "Privacy", content: "Old" };
    await savePublicPage({ data: { slug: "privacy", title: "Privacy", content: "New" } });
    expect(submitted()).toEqual([["https://logocolorstudio.com/privacy-policy"]]);
  });
  it("does not write or send unchanged pages", async () => {
    store['pages'] = { slug: "about", title: "About", content: "Same" };
    await savePublicPage({ data: store['pages'] }); expect(writes).toBe(0); expect(send).not.toHaveBeenCalled();
  });
  it("merges one tool change without overwriting other content", async () => {
    store['site_settings'] = { value: '{"logo-extractor":{"title":"Keep"}}' };
    await savePublicOverride({ data: { slug: "cms-detector", entry: '{"title":"Updated"}' } });
    expect(JSON.parse(store['site_settings'].value)['logo-extractor'].title).toBe("Keep");
    expect(submitted()).toEqual([["https://logocolorstudio.com/tools/cms-detector"]]);
  });
  it("sends removal of a tool override but ignores repeat reset", async () => {
    store['site_settings'] = { value: '{"page-brand-colors":{"title":"Updated"}}' };
    await savePublicOverride({ data: { slug: "page-brand-colors", entry: '{}' } });
    await savePublicOverride({ data: { slug: "page-brand-colors", entry: '{}' } });
    expect(writes).toBe(1); expect(submitted()).toEqual([["https://logocolorstudio.com/brand-colors"]]);
  });
  it("rejects non-admin callers before any reads/writes or requests", async () => {
    state.context.supabase.rpc.mockResolvedValue({ data: false, error: null });
    await expect(savePublicPost({ data: post as any })).rejects.toThrow("Admin access required");
    await expect(testIndexNowBrandColors()).rejects.toThrow("Admin access required");
    expect(writes).toBe(0); expect(send).not.toHaveBeenCalled();
  });
  it("requires the auth middleware for anonymous callers", async () => {
    state.context = null;
    await expect(testIndexNowBrandColors()).rejects.toThrow("Unauthenticated"); expect(send).not.toHaveBeenCalled();
  });
  it("has a fixed single-page protected acceptance action", async () => {
    const result = await testIndexNowBrandColors();
    expect(result.status).toBe(202); expect(submitted()).toEqual([["https://logocolorstudio.com/brand-colors"]]);
  });
  it("rejects admin paths submitted as page/tool content", async () => {
    await expect(savePublicPage({ data: { slug: "admin", title: "Admin", content: "Text" } })).rejects.toThrow();
    await expect(savePublicOverride({ data: { slug: "admin", entry: '{}' } })).rejects.toThrow();
    expect(writes).toBe(0); expect(send).not.toHaveBeenCalled();
  });
});