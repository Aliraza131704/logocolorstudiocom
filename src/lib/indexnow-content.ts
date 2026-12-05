import { SITE_URL } from "./seo";
import { TOOLS } from "./tools";
import { parseToolOverrides } from "./tool-overrides";

export const PAGE_PATHS: Record<string, string> = {
  about: "/about", contact: "/contact", privacy: "/privacy-policy",
  terms: "/terms-of-service", disclaimer: "/disclaimer", cookies: "/cookie-policy",
};
const MAIN_PATHS: Record<string, string> = {
  "page-home": "/", "page-tools": "/tools", "page-palettes": "/palettes",
  "page-brand-colors": "/brand-colors", "page-blog": "/blog", "page-downloads": "/downloads",
  "page-giveaway": "/giveaway", "page-changelog": "/changelog", "page-sitemap": "/sitemap",
};
export const overridePath = (slug: string) => MAIN_PATHS[slug] ?? TOOLS.find(t => t.slug === slug)?.path;

function stable(value: unknown): string {
  if (Array.isArray(value)) return JSON.stringify(value.map(stable));
  if (value && typeof value === "object") return JSON.stringify(Object.entries(value).filter(([, v]) => v !== undefined).sort(([a], [b]) => a.localeCompare(b)).map(([k, v]) => [k, stable(v)]));
  return JSON.stringify(value) ?? "";
}
export const materiallyEqual = (a: unknown, b: unknown) => stable(a) === stable(b);
export type BlogContent = {
  slug: string; status: string; published_at: string; title: string; content: string;
  excerpt: string; cover_image: string; cover_alt: string; category: string; tags: string[];
  author: string; seo_title: string; meta_description: string; og_image: string;
};
export function blogUrls(before: BlogContent | null, after: BlogContent | null, now = Date.now()): string[] {
  const visible = (p: BlogContent | null) => p?.status === "published" && Date.parse(p.published_at) <= now;
  const projection = (p: BlogContent | null) => p ? Object.fromEntries([
    "slug", "status", "published_at", "title", "content", "excerpt", "cover_image", "cover_alt",
    "category", "tags", "author", "seo_title", "meta_description", "og_image",
  ].map(k => [k, k === "published_at" ? Date.parse(p.published_at) : p[k as keyof BlogContent]])) : null;
  if (materiallyEqual(projection(before), projection(after))) return [];
  const paths: string[] = [];
  if (visible(before) && before) paths.push(`/blog/${before.slug}`);
  if (visible(after) && after) paths.push(`/blog/${after.slug}`);
  const listing = (p: BlogContent | null) => visible(p) && p ? {
    slug: p.slug, title: p.title, excerpt: p.excerpt, cover: p.cover_image, alt: p.cover_alt,
    category: p.category, tags: p.tags, author: p.author, date: Date.parse(p.published_at),
    words: p.content.replace(/<[^>]+>/g, " ").trim().split(/\s+/).filter(Boolean).length,
  } : null;
  if (!materiallyEqual(listing(before), listing(after))) paths.push("/blog");
  return [...new Set(paths)].map(p => `${SITE_URL}${p}`);
}
export function overrideUrls(before: string, after: string): string[] {
  const a = parseToolOverrides(before), b = parseToolOverrides(after);
  return [...new Set([...Object.keys(a), ...Object.keys(b)])].flatMap(slug => {
    const path = overridePath(slug);
    return path && !materiallyEqual(a[slug], b[slug]) ? [`${SITE_URL}${path}`] : [];
  });
}
export function pageUrls(before: { slug: string; title: string; content: string } | null, after: { slug: string; title: string; content: string } | null): string[] {
  const project = (p: typeof before) => p && { slug: p.slug, title: p.title, content: p.content };
  if (materiallyEqual(project(before), project(after))) return [];
  return [...new Set([before?.slug, after?.slug].flatMap(s => s && PAGE_PATHS[s] ? [`${SITE_URL}${PAGE_PATHS[s]}`] : []))];
}