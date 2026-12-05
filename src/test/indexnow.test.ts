import { describe, expect, it, vi } from "vitest";
import { readFileSync } from "node:fs";
import { blogUrls, overrideUrls, pageUrls, type BlogContent } from "@/lib/indexnow-content";
import { submitIndexNow } from "@/lib/indexnow.server";

const key = readFileSync("public/indexnow.txt", "utf8");
const production = "https://logocolorstudio.com/admin";
const url = "https://logocolorstudio.com/brand-colors";
const post: BlogContent = { slug: "guide", status: "published", published_at: "2026-01-01T00:00:00.000Z", title: "Guide", content: "<p>One two</p>", excerpt: "Excerpt", cover_image: "", cover_alt: "", category: "Guides", tags: [], author: "Ali Raza", seo_title: "", meta_description: "", og_image: "" };
const now = Date.parse("2026-12-05T20:03:00Z");
describe("changed canonical content", () => {
  it("submits a new published post and affected listing", () => expect(blogUrls(null, post, now)).toEqual(["https://logocolorstudio.com/blog/guide", "https://logocolorstudio.com/blog"]));
  it("ignores a new draft", () => expect(blogUrls(null, { ...post, status: "draft" }, now)).toEqual([]));
  it("ignores future scheduled posts", () => expect(blogUrls(null, { ...post, published_at: "2030-01-01T00:00:00Z" }, now)).toEqual([]));
  it("ignores unchanged saves", () => expect(blogUrls(post, { ...post }, now)).toEqual([]));
  it("ignores equivalent publication timestamps with different UTC notation", () => expect(blogUrls(post, { ...post, published_at: "2026-01-01T00:00:00+00:00" }, now)).toEqual([]));
  it("submits material article changes without an unchanged listing", () => expect(blogUrls(post, { ...post, content: "<p>Three four</p>" }, now)).toEqual(["https://logocolorstudio.com/blog/guide"]));
  it("submits old and new paths for a rename", () => expect(blogUrls(post, { ...post, slug: "renamed" }, now)).toEqual(["https://logocolorstudio.com/blog/guide", "https://logocolorstudio.com/blog/renamed", "https://logocolorstudio.com/blog"]));
  it("submits the removed path on unpublish", () => expect(blogUrls(post, { ...post, status: "draft" }, now)).toEqual(["https://logocolorstudio.com/blog/guide", "https://logocolorstudio.com/blog"]));
  it("submits the removed path on deletion", () => expect(blogUrls(post, null, now)).toEqual(["https://logocolorstudio.com/blog/guide", "https://logocolorstudio.com/blog"]));
  it("submits a draft becoming public", () => expect(blogUrls({ ...post, status: "draft" }, post, now)).toContain("https://logocolorstudio.com/blog/guide"));
  it("ignores removed drafts", () => expect(blogUrls({ ...post, status: "draft" }, null, now)).toEqual([]));
  it("maps legal content to its actual canonical URL", () => expect(pageUrls(null, { slug: "privacy", title: "Privacy", content: "Text" })).toEqual(["https://logocolorstudio.com/privacy-policy"]));
  it("ignores unknown/admin page paths", () => expect(pageUrls(null, { slug: "admin", title: "Admin", content: "Text" })).toEqual([]));
  it("ignores timestamp-only page saves", () => expect(pageUrls({ slug: "about", title: "About", content: "Text" }, { slug: "about", title: "About", content: "Text" })).toEqual([]));
  it("maps changed tool content without submitting other tools", () => expect(overrideUrls('{"cms-detector":{"title":"Old"},"logo-extractor":{"title":"Same"}}', '{"cms-detector":{"title":"New"},"logo-extractor":{"title":"Same"}}')).toEqual(["https://logocolorstudio.com/tools/cms-detector"]));
  it("submits a removed override (default content restored)", () => expect(overrideUrls('{"page-brand-colors":{"intro":"Updated"}}', '{}')).toEqual([url]));
  it("ignores reordered unchanged JSON", () => expect(overrideUrls('{"cms-detector":{"title":"Title","intro":"Intro"}}', '{"cms-detector":{"intro":"Intro","title":"Title"}}')).toEqual([]));
  it("never submits anonymous forms or unrecognized override keys", () => expect(overrideUrls('{}', '{"admin":{"title":"Admin"},"newsletter":{"title":"Form"}}')).toEqual([]));
});
describe("server-only IndexNow transport with a mock", () => {
  it("keeps the exact 32-byte uploaded verification value", () => expect(Buffer.from(key)).toEqual(Buffer.from("f9978eab6d648263cfdf5c7466f2f26c")));
  it("POSTs the exact host/key/explicit keyLocation and only affected URLs", async () => {
    const send = vi.fn<typeof fetch>().mockResolvedValueOnce(new Response(key)).mockResolvedValueOnce(new Response(null, { status: 202 }));
    const result = await submitIndexNow([url, url], production, send);
    expect(result).toMatchObject({ outcome: "accepted", status: 202, urls: [url] });
    expect(send.mock.calls[0]?.[0]).toBe("https://logocolorstudio.com/indexnow.txt");
    expect(send.mock.calls[1]?.[0]).toBe("https://api.indexnow.org/indexnow");
    expect(send.mock.calls[1]?.[1]).toMatchObject({ method: "POST", redirect: "manual" });
    expect(JSON.parse(String(send.mock.calls[1]?.[1]?.body))).toEqual({ host: "logocolorstudio.com", key, keyLocation: "https://logocolorstudio.com/indexnow.txt", urlList: [url] });
  });
  it.each(["http://localhost:8080/admin", "https://logocolorstudio.lovable.app/admin", "https://id-preview--example.lovable.app/admin"])("does not contact IndexNow from %s", async origin => {
    const send = vi.fn<typeof fetch>();
    expect((await submitIndexNow([url], origin, send)).outcome).toBe("skipped"); expect(send).not.toHaveBeenCalled();
  });
  it("excludes admin/login/API/referral/external/query/fragment URLs", async () => {
    const send = vi.fn<typeof fetch>();
    await submitIndexNow(["https://logocolorstudio.com/admin", "https://logocolorstudio.com/login", "https://logocolorstudio.com/api/public/forms", "https://logocolorstudio.com/r/link", "https://other.example/blog", `${url}?draft=1`, `${url}#heading`], production, send);
    expect(send).not.toHaveBeenCalled();
  });
  it("does not POST before the production key is deployed", async () => {
    const send = vi.fn<typeof fetch>().mockResolvedValue(new Response("Not found", { status: 404 }));
    expect((await submitIndexNow([url], production, send)).outcome).toBe("failed"); expect(send).toHaveBeenCalledTimes(1);
  });
  it("rejects altered key bytes including an extra newline", async () => {
    const send = vi.fn<typeof fetch>().mockResolvedValue(new Response(`${key}\n`));
    expect((await submitIndexNow([url], production, send)).outcome).toBe("failed"); expect(send).toHaveBeenCalledTimes(1);
  });
  it("returns the actual 200 status", async () => {
    const send = vi.fn<typeof fetch>().mockResolvedValueOnce(new Response(key)).mockResolvedValueOnce(new Response(null, { status: 200 }));
    expect((await submitIndexNow([url], production, send)).status).toBe(200);
  });
  it("handles service errors without throwing", async () => {
    const send = vi.fn<typeof fetch>().mockResolvedValueOnce(new Response(key)).mockResolvedValueOnce(new Response(null, { status: 503 }));
    expect(await submitIndexNow([url], production, send)).toMatchObject({ outcome: "failed", status: 503 });
  });
  it("handles network failures without throwing", async () => {
    const send = vi.fn<typeof fetch>().mockRejectedValue(new Error("Network outage"));
    expect(await submitIndexNow([url], production, send)).toMatchObject({ outcome: "failed", status: null });
  });
  it("bounds both requests with timeouts", async () => {
    const send = vi.fn<typeof fetch>().mockResolvedValueOnce(new Response(key)).mockResolvedValueOnce(new Response(null, { status: 202 }));
    await submitIndexNow([url], production, send);
    expect(send.mock.calls.every(([, init]) => init?.signal instanceof AbortSignal)).toBe(true);
  });
});