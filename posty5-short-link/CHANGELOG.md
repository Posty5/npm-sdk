# Changelog

## 5.2.0 — Redirect mode

Additive (minor). Needs the API release with the redirect mode
(short-link-redirect-mode); an older API refuses the new field.

### Added

- `landingPageMode` (`"confirm"` | `"auto"`) on `create()`, `update()` and every
  returned link, with the `LandingPageMode` type. It picks the page visitors see
  while `isEnableLandingPage` is true: `confirm` (the default, as before) waits
  for Continue; `auto` loads the owner's Google Analytics and pixels, then
  forwards by itself. An update that omits it keeps the stored mode.
- `pixelsMode` (`"account"` | `"own"` | `"none"`) on `create()`, `update()`,
  `setRules()` and `get()`, with the `LinkPixelsMode` type: use the pixels of the
  account settings, the link's own, or none. Account pixels load only on a page
  the link opens. Needs the API release with account tracking.

### Changed

- `pageInfo.title` and `pageInfo.description` are no longer required while the
  landing page is on: an empty one is filled from the destination page.

## 5.1.0 — List date filters

Additive (minor): optional fields only, no behaviour change for existing
calls. Needs the API release with the list date filters (redesign-dashboards
API-03); against an older API the fields are ignored.

### Added

- `IListParams.fromDate` / `toDate` (`YYYY-MM-DD`): `list()` sends them as
  query params to filter on the creation date. The API applies the window only
  when both are sent (a lone bound filters nothing) and rounds it to whole UTC
  days. The SDK does not check the pair; the API decides.
- `export()` passes the same window, and the export endpoint applies it.

### Security

- Ids are percent-encoded (`encodeURIComponent`) before they go into a request path. An id such as `../webhook-endpoints` or `x?y=1` used to rewrite the route (axios resolves `..`), so a caller passing user input as an id could reach a different API endpoint with its own API key. Valid ids are unchanged on the wire.

## 5.0.0

Optimistic concurrency. Released in lockstep with every `@posty5/*` package
that writes (all at 5.0.0). Needs the API's versioned-writes release.

### Breaking changes

- **Versioned writes.** Every update, delete and state-change method takes the document's version (`__v`) as a required argument and sends it as `If-Match: "<v>"` (bulk methods send a `versions` map). Omitting it is a compile error in TypeScript and a `TypeError` at runtime.
- **New return types.** Methods that returned `void`, a boolean or a rebuilt subset now return the server's result with `__v` set to the new version (at least `{ _id, __v }`). Deletes still return nothing: no successor document exists.
- **Two typed errors** (from `@posty5/core`): `ConflictError` (409 `VERSION_CONFLICT`, carries `currentVersion` and `resourceId`) and `VersionRequiredError` (428 `VERSION_REQUIRED`). Any other 409 stays a generic `Posty5Error`.
- **No automatic retry** of a versioned write (any request carrying `If-Match`), nor of a 409 or 428: a lost response retried with the old version would report a false conflict. The caller decides.
- Every entity model declares `__v: number`.
- In this package: `ShortLinkClient.update(id, data, version)`, `delete(id, version)`, `setRules(id, rules, version)`; `LinkCampaignClient.update(id, data, version)`, `delete(id, version, options?)`.

### Migration

```ts
const link = await client.get(id);
await client.update(id, { name, baseUrl: link.baseUrl, templateId }, link.__v);
```

## 4.6.0

Short link controls. A minor: `@posty5/core` is unchanged (peer `^4.5.0`) and
the optimistic-concurrency 5.0.0 release is not in progress, so `update` /
`setRules` / campaign `update` / `delete` take no version argument. Needs the
API release of short link controls; `checkHealth` needs the health-monitor
route (`POST /api/short-link/:id/health-check`).

### Added

- Create / update fields: `access` (`activeFrom`, `expiresAt`, `maxVisits`,
  `fallbackUrl`, write-only `password`), `routing`, `variants`, `utm`,
  `pixels`, `pixelsConsentAcknowledged`, `tags`, `campaignId`,
  `health: { enabled }`. Types in `interfaces/requests/link-rules.ts`.
- Responses: `access.hasPassword` (the password is never returned), `routing`,
  `variants`, `utm`, `pixels`, `tags`, `campaignId`, `hasRules`,
  `hasPassword`, `expiresAt`, `health`.
- `list()` / `export()` filters `tags: string[]` (sent comma-joined) and `campaignId`.
- `listTags(term?)`, `checkHealth(id)`, `setRules(id, rules)` (partial; reads
  the link only when `baseUrl` / `templateId` are not passed).
- `LinkCampaignClient` — `list`, `get` (with `linkCount`, `totalVisits`),
  `create`, `update`, `delete(id, { detach })` over `/api/link-campaign`.

### Deprecated

- `tag` on requests, responses and list filters — use `tags`. Still sent; when
  both are sent the API applies `tags`.

## 4.5.0

Needs `@posty5/core` 4.5.0 and the API release of link bulk create, bulk jobs
and export.

### Added

- **`createMany(rows, options?)`** — `POST /api/short-link/bulk` in sequential
  chunks of at most 100 with a per-chunk `Idempotency-Key`; a chunk is retried
  with the same key on a network error or 5xx; `row` is the 1-based index in
  `rows`. A whole-request failure (gate, credits) throws
  `Posty5BulkCreateError` with `partialResult`. `createMany([])` sends nothing.
- **`export(params?)`** — `GET /api/short-link/export`, CSV or JSON, list filters.
- **`createBulkJob`, `getBulkJob`, `getBulkJobResultUrl(id, "result" | "errors")`,
  `cancelBulkJob`, `waitForBulkJob`** over `/api/link-bulk-jobs` (kind `shortLinks`).

## 4.4.0

Needs `@posty5/core` 4.4.0 (the analytics and statistics types and query
helpers live there) and the API release of link + QR visit analytics; against
an older API `getAnalytics()` fails, as the route does not exist there, and
`statistics()` answers the old meaning of `daily` (links created per day).

### Added

- **`getAnalytics(id, query?)`** — `GET /api/short-link/:id/analytics`. Returns
  `ILinkAnalyticsResponse`: `totals` (`visits`, `uniqueVisitors`,
  `botVisits`), `series` (one point per `interval`), `breakdowns` and `meta`
  (`from`, `to`, `interval`, `timezone`, `source`, `analyticsStartedAt`,
  `locked`, `maxHistoryDays`). Query: `from` / `to` (`YYYY-MM-DD` or an ISO date-time;
  a `Date` is sent as its UTC day), `interval` (`day` | `week` | `month`), `tz` (IANA),
  `breakdown` (a list, joined with `,`, or `"all"`; omitted or an empty list
  means every breakdown the plan allows), `limit` (rows per breakdown, 1–50,
  default 10; the overflow is key `other`, missing values are key `unknown`).
- **`statistics(query?)`** — `GET /api/short-link/statistics`, over all your links.
  Query: `period` (`today` | `7d` | `30d` | `month` | `custom`, default `30d`)
  or `from` / `to` (`YYYY-MM-DD`; a `Date` is sent as its UTC day). Returns
  `{ range, data }`: `data.totals` (`totalLinks`, `totalVisitors`, `avgVisitorsPerLink`,
  `visitsInRange`, `uniqueVisitorsInRange`, `botVisitsInRange`), `data.daily`
  (one row per **UTC** day: `createdCount`, and `visitorsSum` = visits by
  people that day, bots excluded) and `data.topLinks` (up to ten links with the
  most visits in the range, each with `visitsInRange`; links with no visits in
  the range are left out). Deferred from 4.3.0 (TP-D6) until `daily` meant
  visits per day.
- Re-exports of the analytics and statistics types from `@posty5/core`
  (`ILinkAnalyticsQuery`, `ILinkAnalyticsResponse`, `ILinkStatisticsQuery`, …).

### Notes

- Bots and link-preview fetchers are not in `visits`; they are counted in
  `totals.botVisits`. `uniqueVisitors` over several days is the sum of each
  day's uniques. There is no data before `meta.analyticsStartedAt`.
- `breakdown: "all"` returns what the owner's plan allows and lists the rest in
  `meta.locked`; naming a breakdown the plan does not include (or a `from` older
  than the plan's history) throws `AuthorizationError` (403, "This feature is
  not available on your current plan."). `meta.maxHistoryDays` is `30` on Free
  and `null` on Starter and up; `requiredPlan` is a plan key such as `"basic"`.
  Reading analytics costs no credits.
- An unknown or deleted id throws `ValidationError` (400, "The Short Link Is Not Found"),
  not `NotFoundError`.
- `channel` is `qr` for scans of short-link QR images downloaded after the
  API release, `link` otherwise (older images count as `link`).

## 4.3.0

Targets the API release of the link + QR truth pass: `androidUrl`, `iosUrl`,
the `isEnableLandingPage` keep-on-update rule and the `pageInfo.title` filter
need that API; against an older API, `androidUrl` / `iosUrl` are refused as
unknown keys.

### Added

- **`androidUrl` / `iosUrl`** on `create()` and `update()` — the Android and iOS
  destinations opened instead of `baseUrl`. `https:`, `http:` or an app scheme
  (`myapp://…`); never `javascript:`, `data:`, `vbscript:`, `file:`, `about:`,
  `blob:`. On create, an empty value falls back to the target page's `al:*`
  meta. On update, a present key wins (`""`/`null` clears it); an absent key is
  re-derived when `baseUrl` changes and kept when it does not.
- **`isEnableLandingPage`** on `create()`, and as a `list()` filter.
- **`"pageInfo.title"`** list filter.
- `IShortLinkFullDetailsResponse.isSupportAndroidDeepUrl` /
  `isSupportIOSDeepUrl` (always `!!androidUrl` / `!!iosUrl`).

### Changed

- **`templateId` is required** on `ICreateShortLinkRequest` and
  `IUpdateShortLinkRequest`. The API refuses every API-key create or update
  without it, so code that omitted it never worked; it now fails to compile.
- `get()` returns `IGetShortLinkResponse` (full details, deep links included);
  `ICreateShortLinkResponse` and `IUpdateShortLinkResponse` are the full
  details too — what the API already returned. Both are supersets of the old
  types.
- `update()` documents that an omitted `isEnableLandingPage` keeps the stored
  value.
- The client copies the request instead of sending it as is; the caller's
  object is never modified.

### Deprecated

- **`isEnableMonetization`** (create, update, list, response). The API never
  accepted it — its validation answered 400. The client now deletes it from
  every body and query, so old code compiles and stops failing. Removed in
  5.0.0.
- **`"pageinfo.title"`** list filter (lower-case `i`): it never matched the
  stored field. `list()` sends it as `"pageInfo.title"`; an explicit
  `"pageInfo.title"` wins. Removed in 5.0.0.

### Documentation

- README: monetization removed; `templateId` stated as required at the top of
  "Create"; landing page, deep links and the upgrade note documented.
