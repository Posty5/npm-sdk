# Changelog

## 5.5.0 — Threads and X on video posts

Additive (minor): optional fields, no behaviour change for existing calls. The API already takes these blocks on
video posts (workspace and account, short and long).

### Added

- `threads?: IThreadsVideoConfig` (`text` ≤ 500 characters, `reply_control`, `topic_tag`) and
  `twitter?: ITwitterVideoConfig` (`text` ≤ 280 weighted characters, `reply_settings`, `quote_tweet_id`) on
  `IPublishOptions`, `IPublishToAccountOptions`, `IPostSetting`, `IAccountPostSetting`,
  `ICreateSocialPublisherPostRequest` and `ICreateSocialPublisherAccountPostRequest`.
- `SOCIAL_PUBLISHER_POST_FEATURES.shortVideoTextPlatforms` (`true`).

### Fixed

- `publishShortVideoToWorkspace`, `publishShortVideoToAccount`, `publishLongVideoToWorkspace` and
  `publishLongVideoToAccount` dropped `threads` and `twitter`; they are now forwarded. Before, a workspace with a
  Threads account got a block built from the first caption, and the whole post was refused when that caption was
  longer than 500 characters.
- Their "at least one platform configuration" check now counts `threads` and `twitter`.

### Notes

- X takes videos of at most 140 seconds and Threads 300; a short video over that fails on that platform at publish
  time (the other platforms still publish). Use `excludePlatforms` to leave it out.

## 5.4.0 — Leave platforms out of a workspace post

Additive (minor): an optional field, no behaviour change for existing calls. Needs the API of 2026-12-19
(`excludePlatforms` on workspace posts); an older API rejects the unknown field only when it is sent.

### Added

- `excludePlatforms?: ExcludablePlatform[]` on `IPublishOptions` (short and long video to a workspace),
  `ICreateSocialPublisherPostRequest`, `IPostSetting`, `ICreateImagePostToWorkspaceRequest` and
  `ICreateTextPostToWorkspaceRequest`. The listed connected platforms are not published to, need no config block and
  are not charged. Omitted or empty: every connected platform. The API refuses the post when nothing is left.
- `SOCIAL_PUBLISHER_POST_FEATURES.excludePlatforms` (`true`), for callers that must detect the installed SDK.

## 5.3.0

### Added

- **`allowPostDefaultComments`** on every create request and publish option (default `true`). The API adds the
  workspace's defaults for the post type plus account defaults marked `applyToWorkspacePosts` (or, on an account post,
  that account's defaults) after `comments`. **They are charged like any other comment.** Send `false` to add none.
  Nothing is added when the plan does not include comments.
- `ICommentRequest` gains `postToThreads`, `postToTwitter`, `defaultCommentId` and `defaultCommentSource`.
- `ICreatePostResult.warnings`: defaults dropped because a platform was at its comment ceiling.
- `MAX_POST_COMMENTS_PER_PLATFORM` (10) and `MAX_POST_COMMENTS_TOTAL` (30). `MAX_POST_COMMENTS` is deprecated and now
  means the per-platform ceiling.

### Fixed

- `publishShortVideo*` and `publishLongVideo*` forwarded only the single `comment`; `comments` is now sent too.

## 5.2.0 — Remove from one platform

Additive (minor): an optional argument, no behaviour change for existing calls.
Needs the API with per-platform removal (`POST /:id/remove` body `platform`).

### Added

- `removePost(id, version, platform?)`: with `platform`, removes the post
  from that platform only; the other platforms keep their copies and the post
  becomes `partiallyRemoved`. The post must have been published there
  (platform status `done` or `removeFailed`). A `partiallyRemoved` post can
  be removed again.
- `SocialPublisherPostRemovePlatformType` (the six platforms) and the
  `partiallyRemoved` post status, which the API already returned.
- `IRemovePostResponse.results` is keyed by the six platforms.

## 5.1.0 — List date filters

Additive (minor): optional fields only, no behaviour change for existing
calls. No API release needed: the post list has always accepted the filter,
but no SDK exposed it until now.

### Added

- `IListParams.fromDate` / `toDate` (`YYYY-MM-DD`): `list()` sends them as
  query params to filter on the creation date. The API applies the window only
  when both are sent (a lone bound filters nothing) and rounds it to whole UTC
  days. The SDK does not check the pair; the API decides.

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
- In this package: `reschedulePost(id, data, version)` now returns `{ _id, __v }`; `deletePost(id, version)`; `removePost(id, version)`. The tus resumable upload is unchanged (its 409 is not a `ConflictError`).

### Migration

```ts
const post = await client.getStatus(id);
await client.reschedulePost(id, { schedule: 'now' }, post.__v);
```

## 4.6.0

- **Text posts** — `createTextPostToWorkspace`, `createTextPostToAccount` (Facebook, Threads, X overrides; comments, hashtags, tracked links).
- **Stories** — `createStoryPostToWorkspace`, `createStoryPostToAccount` (media by URL; the account form requires `platform`).
- Create methods stamp `createdFrom` from `HttpClient.createdFrom` instead of a fixed `"npmPackage"`.
- **Fix:** `reschedulePost` sends `scheduleType` + `scheduledAt` flat, as the edit route requires; it sent the create routes' `schedule` object, which the API refused.
- **Packaging fix:** `@posty5/core` is now a peer dependency (`^4.3.0`). 4.2.0 was published with `"dependencies": { "@posty5/core": "file:../posty5-core" }`, which cannot resolve outside this repository.
- `package.json` was left at 4.2.0 through the 4.3.0–4.5.0 entries below (none of them reached npm); this release realigns it.

## 4.5.0

### Added

- **Up to five comments per post.** `comments?: ICommentRequest[]` on every
  create-post request that took a single `comment`, each with its own
  `delayMinutes`, its own optional image and its own per-platform flags.
  `MAX_POST_COMMENTS`, `MAX_COMMENT_LENGTH` and `MAX_COMMENT_DELAY_MINUTES` are
  exported so a caller can validate before sending rather than after a 400.
- **An image per comment**, as `imageUrl` (any plan, costs us no storage) or
  `imageStorageKey` (uploaded through the account's
  `default-comments/upload-urls`, plan-gated). They are not interchangeable: the
  key is what tells the API the object is ours, and therefore what its cleanup
  path uses when the post or the comment is deleted. A public URL sent in the
  key field makes the image read as external and it is never cleaned up.
- **Per-comment status.** `ICommentStatusDTO[]` on `comments` for each platform,
  carrying the order, the text, the delay and the outcome.

### Deprecated

- `comment?` on every create-post request, in favour of `comments`. It still
  compiles and will for one major version. Send one or the other - the API
  refuses a request carrying both. `commentInfo` on each platform's status stays
  alongside `comments`, mirroring the first entry.

### Fixed

- **The documented credit cost was wrong, on both halves.** A comment is **25
  credits**, not "+1" - the API charges `socialMediaPublisher.commentOnPost`,
  which its plan data prices at 25. And an image post is **50 credits**, not 5.
  Both numbers now come from the API's plan data rather than from memory, and
  both are stated on the interfaces and in the README.

### Documentation

- The comment JSDoc now states the two caveats a caller has no UI to learn from:
  **TikTok is not supported** (it exposes no public comment-posting endpoint, so
  a comment aimed at it reports `notSupported` rather than failing), and **an
  image is Facebook only** (Instagram's and YouTube's comment endpoints are
  text-only, so an image bound for either is dropped with a reason).

## 4.4.0

### Added

- **Explicit upload termination (tus Termination extension).** Aborting still
  leaves the partial upload resumable, which is the right default — in most
  interfaces "pause" and "cancel" are the same button. Where the abort really is
  final, two ways to say so:
  - `terminateOnAbort: true` on both long-video publish helpers sends a `DELETE`
    for the partial upload when `signal` fires.
  - `terminateUpload(uploadUrl)` discards an upload URL you persisted earlier
    and decided not to resume. It never throws — a cleanup that fails is not
    worth an error, since the server expires abandoned uploads after 24 hours.

### Documentation

- README now states the file boundary the long-video helpers have always had:
  browser `File`/`Blob` or a hosted URL, **not** a Node `ReadStream` or a
  filesystem path — with the `readFile` -> `File` bridge for Node callers and a
  note on why the streaming variant does not exist.
- `onProgress` no longer claims to report only 0 and 100. That has been per-chunk
  since resumable uploads landed in 4.3.0; the 0/100 behaviour survives only on a
  server without the resumable service.

## 4.3.0

### Added

- **Resumable uploads (tus 1.0.0).** A long video now transfers in 8MiB chunks
  to the API's resumable endpoint, so a dropped connection costs one chunk
  rather than the whole file. Falls back to the signed PUT automatically when
  the server does not offer the resumable service.
  - `uploadResumable(target, file, options)` and `supportsResumableUpload(target)`
    are exported for callers driving their own uploads.
  - `onUploadUrl` and `resumeFrom` on both long-video publish helpers: keep the
    URL from the first and pass it to the second to continue an interrupted
    transfer, including after a page reload. The ticket expires in minutes, but
    an upload that already exists resumes by its own URL and is unaffected.
  - `signal` on both helpers aborts the transfer. Uploaded bytes stay on the
    server and can be resumed; no post is created, so nothing is charged.

### Fixed

- **The resumable fields on `IGenerateUploadUrlsResponse` had the wrong names.**
  4.2.0 declared `uploadEndpoint` / `uploadTicket`; the API sends `tusEndpoint`,
  `ticket`, `ticketExpiresAt` and `maxSize`. The old names always read
  `undefined`. Anyone who wrote code against them in 4.2.0 must rename.
- `SocialPublisherPostType` on the two post response shapes still omitted
  `longVideo`; both now include it.

### Changed

- The two upload slots are typed as a shared `IUploadTarget` rather than two
  inline shapes, so the resumable client and the response describe one thing.

## 4.2.0

### Added

- **Long video posts** (up to 60 minutes):
  - `client.publishLongVideoToWorkspace()` and `client.publishLongVideoToAccount()`,
    accepting a `File` or a direct URL and handling upload + create in one call.
  - `client.getLongVideoQuote(videoURL)` → `ILongVideoQuoteResponse`: the
    server-measured duration, the exact credit cost, and a per-platform verdict,
    so the price can be shown before the user commits.
  - `onProgress` on both publish helpers. Note the underlying uploader reports
    0 then 100 rather than continuous progress; intermediate values need
    `XMLHttpRequest`, which is not available in Node.
  - `IPublishLongVideoResult` carries `durationSeconds`, `creditUnits`,
    `credits` and `refusedTargets` — targets dropped because the video exceeds
    that platform's own limit. The post still publishes to the rest.
- `client.reschedulePost(id, { schedule, caption? })` — move a not-yet-published
  post to another time, or send it now. Costs no credits.
- `postType` on `IGenerateUploadUrlsRequest`. Passing `"longVideo"` makes the
  server check plan gating and affordability BEFORE the upload starts.
- `uploadEndpoint` / `uploadTicket` on `IGenerateUploadUrlsResponse` — the
  resumable (tus) destination, which survives a dropped connection where a
  single PUT does not.
- `IVideoDTO` response shape and `video?` on the post responses.
- `LONG_VIDEO_MAX_DURATION_SECONDS` (3600) and `LONG_VIDEO_CREDIT_UNIT_SECONDS`
  (300) exported for client-side pre-checks. The server remains the authority.

### Changed

- `SocialPublisherPostType` widened from `"shortVideo"` to
  `"shortVideo" | "longVideo" | "image" | "text"`. **Code switching on a post's
  `type` must tolerate values it does not recognise** — `image` and `text` were
  already returned by the API and simply missing from this union.

### Pricing

- Long video costs **50 credits per started 5 minutes**
  (`units = ceil(durationSeconds / 300)`). A 12-minute video costs 150; so does
  a 15-minute one. The duration is measured server-side and cannot be supplied
  by the caller.
- Requires the `socialMediaPublisher.longVideoPost` plan feature.

### Not included

- `deletePost()` is **not** in this release. The API has no
  `DELETE /api/social-publisher-post/:id` route yet. `removePost()` remains the
  way to take down media that has already published (50 credits).

## 4.1.0

### Added

- New **image post** type alongside short-video:
  - `ICreateImagePostToWorkspaceRequest` and `ICreateImagePostToAccountRequest`
    request shapes.
  - `client.createImagePostToWorkspace()` and `client.createImagePostToAccount()`
    methods (hitting `POST /api/social-publisher-post/image/{workspace,account}`).
  - `IImageMediaRequest` block + `ImageSourceType` union (`"image-file"`
    / `"image-url"`).
  - `IImageDTO` response shape and `image?` field on
    `ISocialPublisherPostStatusResponse`; `type` widened to `"shortVideo" | "image"`.
- Pricing: image post costs **5 credits**; auto-comment adds **+1** as
  before. YouTube community image posts are always reported as
  `notSupported` (the YouTube Data API doesn't expose them).

## 4.0.0

### Breaking Changes

- **Removed** the four per-platform allow flags
  (`isAllowYouTube`, `isAllowTiktok`, `isAllowFacebookPage`, `isAllowInstagram`)
  from every request / setting interface:
  `ICreateSocialPublisherPostRequest`,
  `ICreateSocialPublisherAccountPostRequest`,
  `IPostSetting`, `IAccountPostSetting`.
- **Removed** `platforms: Array<...>` from `IPublishOptions` and
  `IPublishToAccountOptions`. The server now derives publish targets from
  the workspace's connected accounts (or the account's `platform` field).
  Supply a config block (`youtube` / `tiktok` / `facebook` / `instagram`)
  for each connected platform — that's the only signal the SDK needs.
- The `publish*` helpers no longer validate
  "at least one platform specified"; they instead require at least one
  platform config block.

### Migration

```diff
- await client.publishShortVideoToWorkspace({
-   workspaceId: 'ws',
-   video: file,
-   platforms: ['youtube', 'tiktok'],
-   youtube: {...},
-   tiktok: {...},
- });
+ await client.publishShortVideoToWorkspace({
+   workspaceId: 'ws',
+   video: file,
+   youtube: {...},
+   tiktok: {...},
+ });
```

If your workspace has Facebook + Instagram connected and you previously
sent `isAllowFacebookPage: false` to opt one of them out, you can no
longer do that per-post — disconnect the account at the workspace level
instead.

## 3.1.0

### Added

- Optional post-publish **comment** support on create-post requests
  (`ICommentRequest` with `text` + per-platform booleans
  `postToFacebook` / `postToInstagram` / `postToYoutube` / `postToTiktok`).
- New `comment` field on `ICreateSocialPublisherPostRequest`,
  `ICreateSocialPublisherAccountPostRequest`, `IPostSetting`,
  `IAccountPostSetting`, `IPublishOptions`, `IPublishToAccountOptions`
  and all `IQuickPublish*Options` shapes.
- `CommentStatusType` union: `"pending" | "processing" | "done" | "error" | "skipped" | "notSupported"`.
- `ICommentInfoDTO` response interface, surfaced as the optional
  `commentInfo` field on each per-platform status DTO
  (Facebook / Instagram / YouTube / TikTok).
- README example for posting a comment alongside a short video, with a
  TikTok-not-supported note.

### Notes

- Pricing: comment adds +1 credit on top of the video charge (Pro plan).
- TikTok always reports `notSupported` for `commentInfo.currentStatus`.
