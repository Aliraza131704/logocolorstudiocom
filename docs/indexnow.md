# IndexNow implementation and verification

## Changed files

- `public/indexnow.txt`: verbatim uploaded UTF-8 file, 32 bytes, no added newline. Served at `/indexnow.txt`.
- `src/lib/indexnow-content.ts`: maps existing legal/page/tool identifiers to their canonical public paths and compares material content. Blog renames notify both paths; creation, unpublish and deletion also notify `/blog` when its listing changes. Timestamp-only and unchanged saves are ignored.
- `src/lib/indexnow.server.ts`: server-only POST to `https://api.indexnow.org/indexnow`, using the uploaded key and explicit `https://logocolorstudio.com/indexnow.txt` keyLocation. Both network operations have four-second timeouts. Errors return a result, never undo saved content.
- `src/lib/publication.functions.ts`: authenticated blog save/delete, managed-page save, and tool/page override save/reset. Reads old records on the server, writes with the existing user's permissions, then notifies affected URLs. The fixed acceptance action accepts no arbitrary URL input.
- `src/routes/admin.tsx`: reuses those save/delete functions and adds the acceptance button under **Settings → IndexNow**.
- `src/components/admin/ToolContentManager.tsx`: reuses the protected override save/reset flow. Changes one entry while preserving unrelated entries.
- `src/test/indexnow.test.ts`, `src/test/publication.test.ts`: mock transport and publication regression tests.
- `src/lib/AGENTS.md`, `roadmap.md`, this document: implementation rules, task status and verification instructions.

No schema, roles, account permissions, public page design, existing URL, content, pricing, credentials or paid service were changed. The public IndexNow key is not a private credential; it is intentionally accessible in the verification file, but notification logic and its key import remain server-side.

## Automatic notification boundaries

- Only authenticated admin mutations can initiate notifications; the existing `has_role` check and user-scoped row permissions also enforce enrolled MFA.
- Only requests received on `https://logocolorstudio.com` may make a live submission. Localhost, preview hosts and the alternate Lovable hostname do not send.
- Future-dated posts and drafts are not public and are excluded. A later save that makes a post publicly available sends it. This change does not introduce a new scheduler.
- Anonymous contact/newsletter/giveaway entries do not notify IndexNow. Admin, login, API, referral, external, query-string and fragment URLs are excluded.
- Before every POST, a bounded GET verifies that the exact uploaded key bytes are deployed at the explicit production keyLocation. A missing/mismatched file stops the POST.
- HTTP 200 and 202 are reported as accepted. Other HTTP statuses, network failures and timeouts are reported without failing publication. No automatic retry or bulk sitemap submission is added.
- Pages in the existing Pages editor support editing only; tool/main-page overrides support adding, editing and resetting to defaults. Blog's existing create/edit/unpublish/delete/rename controls are covered.

## Actual tests performed

Command:

```sh
bunx vitest run src/test/indexnow.test.ts src/test/publication.test.ts src/test/site-quality.test.ts --maxWorkers=2
```

Result: **67 passing tests** (30 IndexNow, 18 publication, 19 existing site-quality regressions).

Covered with a mocked backend and mocked HTTP transport: create/update/remove/unpublish/rename; draft and future-post exclusions; unchanged saves (including equivalent stored date offsets); exact host/key/keyLocation/payload; affected listing URLs only; page/tool override mapping and reset; retaining other tool overrides; anonymous/non-admin rejection; fixed `/brand-colors` action; missing or byte-mismatched production key; HTTP 200/202/503; network failures; bounded requests; preview exclusion; successful content writes surviving outages.

Preview checks:

- `GET http://localhost:8080/indexnow.txt`: **HTTP 200**, `text/plain; charset=utf-8`, body byte-for-byte identical to the uploaded file.
- Signed-in owner opened **Admin → Settings**, clicked **Submit /brand-colors to IndexNow**, and saw **skipped · Preview: no live submission**. No live IndexNow request was made.
- The rendered result was screenshot-checked; no browser page errors were recorded.
- Latest preview compilation reported **build OK**.

## Production acceptance procedure

1. Publish this change. Until publication, do not send a live IndexNow request.
2. Confirm `https://logocolorstudio.com/indexnow.txt` returns HTTP 200, a UTF-8 text content type and exactly the uploaded 32-byte body, without HTML or a newline.
3. Sign in on `https://logocolorstudio.com/admin` and open **Settings → IndexNow**.
4. Click **Submit /brand-colors to IndexNow** once. This protected action first verifies the deployed key, then sends only `https://logocolorstudio.com/brand-colors`.
5. Read the displayed **HTTP status**. `accepted · HTTP 200` or `accepted · HTTP 202` confirms receipt, not guaranteed indexing. A `failed` result preserves all content and reports the status when available.

## Recorded production result

Published with owner approval on 5 December 2026. Verified `https://logocolorstudio.com/indexnow.txt`: **HTTP 200**, `text/plain; charset=utf-8`, exactly the uploaded 32 bytes.

Signed in as the owner on the actual production admin page, then clicked the protected action exactly once. The server verified the deployed key before sending a single URL, `https://logocolorstudio.com/brand-colors`.

**Actual IndexNow HTTP status: 429 (Too Many Requests).** The production control displayed `failed · HTTP 429 · IndexNow did not accept the URLs; content remains saved`. No acceptance is claimed, no retry was sent, no public content changed, and the browser recorded no page errors. HTTP 429 indicates rate limiting; the provider did not disclose its specific cause in this result.

After waiting for the provider's rate limit to clear, the owner may use the same production button to try again and read the actual response. This is a manual verification option, not an automatic retry.