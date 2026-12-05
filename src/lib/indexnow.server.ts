import keyFile from "../../public/indexnow.txt?raw";
import { SITE_URL } from "./seo";

export const INDEXNOW_ENDPOINT = "https://api.indexnow.org/indexnow";
export const INDEXNOW_KEY_LOCATION = `${SITE_URL}/indexnow.txt`;
export type IndexNowResult = { outcome: "accepted" | "failed" | "skipped"; status: number | null; reason: string; urls: string[] };

/** Only the canonical production request origin can send; no preview override exists. */
export async function submitIndexNow(urls: string[], requestUrl: string, send: typeof fetch = fetch): Promise<IndexNowResult> {
  const result = (outcome: IndexNowResult["outcome"], status: number | null, reason: string, submitted: string[] = []): IndexNowResult => ({ outcome, status, reason, urls: submitted });
  try {
    if (new URL(requestUrl).origin !== SITE_URL) return result("skipped", null, "Preview: no live submission");
    const allowed = [...new Set(urls)].filter(url => {
      const u = new URL(url);
      return u.origin === SITE_URL && !u.search && !u.hash && !/^\/(admin|login|api|r)(\/|$)/.test(u.pathname);
    });
    if (!allowed.length) return result("skipped", null, "No changed public URLs");
    // Fail closed until the exact uploaded bytes are available on the public domain.
    const keyResponse = await send(INDEXNOW_KEY_LOCATION, { redirect: "manual", cache: "no-store", signal: AbortSignal.timeout(4000) });
    if (keyResponse.status !== 200 || await keyResponse.text() !== keyFile) return result("failed", keyResponse.status, "Production key file is not deployed or does not match");
    const response = await send(INDEXNOW_ENDPOINT, {
      method: "POST", redirect: "manual", signal: AbortSignal.timeout(4000),
      headers: { "Content-Type": "application/json; charset=utf-8" },
      body: JSON.stringify({ host: new URL(SITE_URL).hostname, key: keyFile.trim(), keyLocation: INDEXNOW_KEY_LOCATION, urlList: allowed }),
    });
    return result(response.status === 200 || response.status === 202 ? "accepted" : "failed", response.status, response.status === 200 || response.status === 202 ? "IndexNow received the URLs" : "IndexNow did not accept the URLs; content remains saved", allowed);
  } catch {
    // Never roll back or throw after a successful content write.
    return result("failed", null, "IndexNow unavailable; content remains saved");
  }
}