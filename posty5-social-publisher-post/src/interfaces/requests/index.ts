/** A platform a workspace post can leave out (`excludePlatforms`). */
export type ExcludablePlatform = 'youtube' | 'tiktok' | 'facebook' | 'instagram' | 'threads' | 'twitter';

import { SocialPublisherPostScheduleType, SocialPublisherPostSourceType, SocialPublisherPostType } from "../../types/type";

export interface IYouTubeConfig {
  title: string;
  description: string;
  tags: string[];
  madeForKids?: boolean;
  defaultLanguage?: string;
  defaultAudioLanguage?: string;
  categoryId?: string;
  localizationLanguages?: string[];
}

export interface ITikTokConfig {
  caption: string;
  disable_duet: boolean;
  disable_stitch: boolean;
  disable_comment: boolean;
  privacy_level: string;
}

export interface IFacebookPageConfig {
  description: string;
  title?: string;
}

export interface IInstagramConfig {
  description: string;
  share_to_feed?: boolean;
  is_published_to_both_feed_and_story?: boolean;
}

/**
 * Threads' block on a video post (5.5.0). `text` is the post, at most 500 characters. When a
 * workspace with a Threads account gets no block, the API builds one from the first caption and
 * refuses the whole post if that is longer than 500 — send your own to stay in control.
 */
export interface IThreadsVideoConfig {
  text: string;
  reply_control?: "everyone" | "accounts_you_follow" | "mentioned_only" | "parent_post_author_only" | "followers_only";
  /** The ONE topic Threads links (letters, digits, `_`; at most 50). */
  topic_tag?: string;
}

/**
 * X's block on a video post (5.5.0). `text` is at most 280 WEIGHTED characters (a link counts
 * 23, most CJK and emoji 2); an explicit block that is longer is refused, never cut. Without a
 * block the API cuts the first caption to fit and reports it. X needs the Pro plan or higher;
 * below it the X target is dropped and reported, the rest of the post goes out. No poll on a video.
 */
export interface ITwitterVideoConfig {
  text: string;
  reply_settings?: "everyone" | "mentionedUsers" | "following";
  /** An X post id or x.com / twitter.com post link to quote. */
  quote_tweet_id?: string;
}

export interface IScheduleConfig {
  type: SocialPublisherPostScheduleType;
  scheduledAt?: Date;
}

/**
 * Image-post source — uploaded to our bucket or fetched from a public URL.
 */
export type ImageSourceType = "image-file" | "image-url";

/**
 * Image-post media block. One of `bucketKey` (uploaded) or `externalUrl`
 * (image-url) must be provided, matching the `source` discriminator.
 */
export interface IImageMediaRequest {
  source: ImageSourceType;
  /** Bucket file URL returned by `generate-upload-urls` (when source = image-file). */
  bucketKey?: string;
  /** Direct public image URL (when source = image-url). */
  externalUrl?: string;
  /** Optional metadata — server uses for soft validation. */
  width?: number;
  height?: number;
  /** e.g. "image/jpeg", "image/png", "image/webp". */
  mimeType?: string;
}

/**
 * Image-post create request (workspace target).
 * Image posts cost **50 credits**, and each comment that actually posts is a
 * further **25**. Both numbers come from the API's plan data
 * (`socialMediaPublisher.imagePost` and `socialMediaPublisher.commentOnPost`);
 * the "5 credits + 1" this line used to carry was wrong on both halves.
 * YouTube community posts are always reported as `notSupported`.
 */
export interface ICreateImagePostToWorkspaceRequest {
  /**
   * Connected platforms of the workspace to leave out of this post (API ≥ 2026-12-19).
   * An excluded platform needs no config block, is not published to and is not charged.
   * Omitted or empty: every connected platform, as before. Refused when nothing is left.
   */
  excludePlatforms?: ExcludablePlatform[];
  /** Workspace ID. */
  workspaceId: string;
  image: IImageMediaRequest;
  /** Shared caption used as the default per-platform description if no
   *  platform-specific block is supplied. 1..8000 chars. */
  caption: string;
  /** Marks the caption as AI-enhanced; surfaces on the status page. */
  aiEnhanced?: boolean;
  youtube?: IYouTubeConfig;
  tiktok?: ITikTokConfig;
  facebook?: IFacebookPageConfig;
  instagram?: IInstagramConfig;
  schedule?: IScheduleConfig;
  /**
   * A single post-publish comment.
   *
   * @deprecated Use {@link comments} instead. Kept for one major version so
   * existing callers keep compiling; the API refuses a request carrying BOTH,
   * so send one or the other.
   */
  comment?: ICommentRequest;
  /**
   * Up to {@link MAX_POST_COMMENTS_PER_PLATFORM} post-publish comments per platform ({@link MAX_POST_COMMENTS_TOTAL} in all), in the order they
   * post.
   *
   * Each carries its own delay, its own optional image and its own per-platform
   * flags — see {@link ICommentRequest}. **25 credits each**, charged per
   * comment that actually posts; a comment aimed at no enabled platform is
   * dropped before it is charged.
   */
  comments?: ICommentRequest[];
  /**
   * Add the saved default comments (default: **true**).
   *
   * On a workspace post: the workspace's defaults for this post type, plus the
   * account defaults marked `applyToWorkspacePosts`. On an account post: that
   * account's defaults. They are added after `comments`, copied onto the post
   * now, and **charged like any other comment**. Defaults past a platform's
   * ceiling are dropped and reported in the result's `warnings`.
   *
   * Send `false` to add none. When omitted and `comments` already carries a
   * `defaultCommentId`, none are added either. Nothing is added when the plan
   * does not include comments.
   */
  allowPostDefaultComments?: boolean;
  tag?: string;
  refId?: string;
}

/**
 * Image-post create request (single-account target).
 */
export interface ICreateImagePostToAccountRequest {
  /** Account ID. */
  accountId: string;
  image: IImageMediaRequest;
  caption: string;
  aiEnhanced?: boolean;
  youtube?: IYouTubeConfig;
  tiktok?: ITikTokConfig;
  facebook?: IFacebookPageConfig;
  instagram?: IInstagramConfig;
  schedule?: IScheduleConfig;
  /**
   * A single post-publish comment.
   *
   * @deprecated Use {@link comments} instead. Kept for one major version so
   * existing callers keep compiling; the API refuses a request carrying BOTH,
   * so send one or the other.
   */
  comment?: ICommentRequest;
  /**
   * Up to {@link MAX_POST_COMMENTS_PER_PLATFORM} post-publish comments per platform ({@link MAX_POST_COMMENTS_TOTAL} in all), in the order they
   * post.
   *
   * Each carries its own delay, its own optional image and its own per-platform
   * flags — see {@link ICommentRequest}. **25 credits each**, charged per
   * comment that actually posts; a comment aimed at no enabled platform is
   * dropped before it is charged.
   */
  comments?: ICommentRequest[];
  /**
   * Add the saved default comments (default: **true**).
   *
   * On a workspace post: the workspace's defaults for this post type, plus the
   * account defaults marked `applyToWorkspacePosts`. On an account post: that
   * account's defaults. They are added after `comments`, copied onto the post
   * now, and **charged like any other comment**. Defaults past a platform's
   * ceiling are dropped and reported in the result's `warnings`.
   *
   * Send `false` to add none. When omitted and `comments` already carries a
   * `defaultCommentId`, none are added either. Nothing is added when the plan
   * does not include comments.
   */
  allowPostDefaultComments?: boolean;
  tag?: string;
  refId?: string;
}

/** At most this many comments one post may send to ONE platform. Enforced server-side. */
export const MAX_POST_COMMENTS_PER_PLATFORM = 10;

/** At most this many comments one post may carry in all. Enforced server-side. */
export const MAX_POST_COMMENTS_TOTAL = 30;

/** @deprecated Use {@link MAX_POST_COMMENTS_PER_PLATFORM}; it is the per-platform ceiling now. */
export const MAX_POST_COMMENTS = MAX_POST_COMMENTS_PER_PLATFORM;

/** Longest a comment may be. */
export const MAX_COMMENT_LENGTH = 2200;

/** Longest a comment may wait after the post before it is published. */
export const MAX_COMMENT_DELAY_MINUTES = 24 * 60;

/**
 * One post-publish comment.
 *
 * Posted under each enabled platform post once the post itself is live, either
 * immediately or after a delay.
 *
 * **Pricing: 25 credits per comment**, charged per comment that actually posts —
 * not per post, and not "+1". Earlier versions of this file documented "+1
 * credit", which was never the price: the API charges
 * `socialMediaPublisher.commentOnPost`, which its plan data prices at 25. A
 * comment aimed at no enabled platform is dropped before it is charged.
 *
 * **TikTok is not supported** and never will be through this API: TikTok exposes
 * no public comment-posting endpoint. A comment aimed at it reports
 * `notSupported` rather than failing.
 *
 * **An image is Facebook only.** Instagram's and YouTube's comment endpoints are
 * text-only, so an image bound for either is dropped with a reason rather than
 * failing the comment.
 */
export interface ICommentRequest {
  /** Comment text (1..{@link MAX_COMMENT_LENGTH} characters). Required. */
  text: string;
  /**
   * How long to wait after the post is published, in minutes.
   *
   * `0` or omitted posts it as soon as the post is live. Maximum
   * {@link MAX_COMMENT_DELAY_MINUTES} (24 hours) — the API refuses more.
   */
  delayMinutes?: number;
  /**
   * A publicly reachable image to attach. **Facebook only** (see above).
   *
   * Use this OR {@link imageStorageKey}, not both. A URL costs us no storage and
   * is available on every plan; uploading is plan-gated.
   */
  imageUrl?: string;
  /**
   * The storage key of an image uploaded through the account's
   * `default-comments/upload-urls` endpoint.
   *
   * Prefer {@link imageUrl} unless you have uploaded the bytes yourself: the key
   * is what tells the API the object is OURS, which is what its cleanup path
   * uses when the post or the comment is deleted. Sending a public URL in this
   * field makes the image read as external and it will never be cleaned up.
   */
  imageStorageKey?: string;
  /** Post the comment on Facebook (default: true). */
  postToFacebook?: boolean;
  /** Post the comment on Instagram (default: true). */
  postToInstagram?: boolean;
  /** Post the comment on YouTube (default: true). */
  postToYoutube?: boolean;
  /** Post the comment on TikTok (default: false — not supported by TikTok). */
  postToTiktok?: boolean;
  /** Post the comment as a Threads reply (default: true). */
  postToThreads?: boolean;
  /** Post the comment as a reply on X (default: true). */
  postToTwitter?: boolean;
  /**
   * Set when this comment was copied from a default comment (for example from
   * `resolveDefaultComments`). A default already carried this way is not added
   * a second time.
   */
  defaultCommentId?: string;
  /** Which kind of default `defaultCommentId` names. */
  defaultCommentSource?: "workspace" | "account";
}

export interface ICreateSocialPublisherPostRequest {
  /**
   * Connected platforms of the workspace to leave out of this post (API ≥ 2026-12-19).
   * An excluded platform needs no config block, is not published to and is not charged.
   * Omitted or empty: every connected platform, as before. Refused when nothing is left.
   */
  excludePlatforms?: ExcludablePlatform[];
  /** Workspace ID */
  workspaceId: string;
  source: SocialPublisherPostSourceType;
  youtube?: IYouTubeConfig;
  tiktok?: ITikTokConfig;
  facebook?: IFacebookPageConfig;
  instagram?: IInstagramConfig;
  /** Threads block (5.5.0); see {@link IThreadsVideoConfig}. */
  threads?: IThreadsVideoConfig;
  /** X block (5.5.0); see {@link ITwitterVideoConfig}. */
  twitter?: ITwitterVideoConfig;
  videoURL?: string;
  thumbURL?: string;
  schedule?: IScheduleConfig;
  /**
   * A single post-publish comment.
   *
   * @deprecated Use {@link comments} instead. Kept for one major version so
   * existing callers keep compiling; the API refuses a request carrying BOTH,
   * so send one or the other.
   */
  comment?: ICommentRequest;
  /**
   * Up to {@link MAX_POST_COMMENTS_PER_PLATFORM} post-publish comments per platform ({@link MAX_POST_COMMENTS_TOTAL} in all), in the order they
   * post.
   *
   * Each carries its own delay, its own optional image and its own per-platform
   * flags — see {@link ICommentRequest}. **25 credits each**, charged per
   * comment that actually posts; a comment aimed at no enabled platform is
   * dropped before it is charged.
   */
  comments?: ICommentRequest[];
  /**
   * Add the saved default comments (default: **true**).
   *
   * On a workspace post: the workspace's defaults for this post type, plus the
   * account defaults marked `applyToWorkspacePosts`. On an account post: that
   * account's defaults. They are added after `comments`, copied onto the post
   * now, and **charged like any other comment**. Defaults past a platform's
   * ceiling are dropped and reported in the result's `warnings`.
   *
   * Send `false` to add none. When omitted and `comments` already carries a
   * `defaultCommentId`, none are added either. Nothing is added when the plan
   * does not include comments.
   */
  allowPostDefaultComments?: boolean;
  /**
   * Tag (optional)
   * Use this field to filter posts by tag.
   * You can pass any custom value from your system.
   */
  tag?: string;
  /**
   * Reference ID (optional)
   * Use this field to filter posts by reference ID.
   * You can pass any custom identifier from your system.
   */
  refId?: string;
}

export interface ICreateSocialPublisherAccountPostRequest {
  /** Account ID */
  accountId: string;
  source: SocialPublisherPostSourceType;
  youtube?: IYouTubeConfig;
  tiktok?: ITikTokConfig;
  facebook?: IFacebookPageConfig;
  instagram?: IInstagramConfig;
  /** Threads block (5.5.0); required by the API when the account is a Threads account. */
  threads?: IThreadsVideoConfig;
  /** X block (5.5.0); required by the API when the account is an X account. */
  twitter?: ITwitterVideoConfig;
  videoURL?: string;
  thumbURL?: string;
  schedule?: IScheduleConfig;
  /**
   * A single post-publish comment.
   *
   * @deprecated Use {@link comments} instead. Kept for one major version so
   * existing callers keep compiling; the API refuses a request carrying BOTH,
   * so send one or the other.
   */
  comment?: ICommentRequest;
  /**
   * Up to {@link MAX_POST_COMMENTS_PER_PLATFORM} post-publish comments per platform ({@link MAX_POST_COMMENTS_TOTAL} in all), in the order they
   * post.
   *
   * Each carries its own delay, its own optional image and its own per-platform
   * flags — see {@link ICommentRequest}. **25 credits each**, charged per
   * comment that actually posts; a comment aimed at no enabled platform is
   * dropped before it is charged.
   */
  comments?: ICommentRequest[];
  /**
   * Add the saved default comments (default: **true**).
   *
   * On a workspace post: the workspace's defaults for this post type, plus the
   * account defaults marked `applyToWorkspacePosts`. On an account post: that
   * account's defaults. They are added after `comments`, copied onto the post
   * now, and **charged like any other comment**. Defaults past a platform's
   * ceiling are dropped and reported in the result's `warnings`.
   *
   * Send `false` to add none. When omitted and `comments` already carries a
   * `defaultCommentId`, none are added either. Nothing is added when the plan
   * does not include comments.
   */
  allowPostDefaultComments?: boolean;
  /**
   * Tag (optional)
   * Use this field to filter posts by tag.
   * You can pass any custom value from your system.
   */
  tag?: string;
  /**
   * Reference ID (optional)
   * Use this field to filter posts by reference ID.
   * You can pass any custom identifier from your system.
   */
  refId?: string;
}

export interface IPostSetting {
  /**
   * Connected platforms of the workspace to leave out of this post (API ≥ 2026-12-19).
   * An excluded platform needs no config block, is not published to and is not charged.
   * Omitted or empty: every connected platform, as before. Refused when nothing is left.
   */
  excludePlatforms?: ExcludablePlatform[];
  /** Workspace ID */
  workspaceId: string;
  youtube?: IYouTubeConfig;
  tiktok?: ITikTokConfig;
  facebook?: IFacebookPageConfig;
  instagram?: IInstagramConfig;
  /** Threads block (5.5.0); see {@link IThreadsVideoConfig}. */
  threads?: IThreadsVideoConfig;
  /** X block (5.5.0); see {@link ITwitterVideoConfig}. */
  twitter?: ITwitterVideoConfig;
  schedule?: IScheduleConfig;
  source: SocialPublisherPostSourceType;
  /**
   * A single post-publish comment.
   *
   * @deprecated Use {@link comments} instead. Kept for one major version so
   * existing callers keep compiling; the API refuses a request carrying BOTH,
   * so send one or the other.
   */
  comment?: ICommentRequest;
  /**
   * Up to {@link MAX_POST_COMMENTS_PER_PLATFORM} post-publish comments per platform ({@link MAX_POST_COMMENTS_TOTAL} in all), in the order they
   * post.
   *
   * Each carries its own delay, its own optional image and its own per-platform
   * flags — see {@link ICommentRequest}. **25 credits each**, charged per
   * comment that actually posts; a comment aimed at no enabled platform is
   * dropped before it is charged.
   */
  comments?: ICommentRequest[];
  /**
   * Add the saved default comments (default: **true**).
   *
   * On a workspace post: the workspace's defaults for this post type, plus the
   * account defaults marked `applyToWorkspacePosts`. On an account post: that
   * account's defaults. They are added after `comments`, copied onto the post
   * now, and **charged like any other comment**. Defaults past a platform's
   * ceiling are dropped and reported in the result's `warnings`.
   *
   * Send `false` to add none. When omitted and `comments` already carries a
   * `defaultCommentId`, none are added either. Nothing is added when the plan
   * does not include comments.
   */
  allowPostDefaultComments?: boolean;
  /** Optional caller-supplied tag, persisted on the created post for filtering. */
  tag?: string;
  /** Optional caller-supplied reference ID, persisted on the created post for filtering. */
  refId?: string;
}

export interface IAccountPostSetting {
  /** Account ID */
  accountId: string;
  youtube?: IYouTubeConfig;
  tiktok?: ITikTokConfig;
  facebook?: IFacebookPageConfig;
  instagram?: IInstagramConfig;
  /** Threads block (5.5.0); required by the API when the account is a Threads account. */
  threads?: IThreadsVideoConfig;
  /** X block (5.5.0); required by the API when the account is an X account. */
  twitter?: ITwitterVideoConfig;
  schedule?: IScheduleConfig;
  source: SocialPublisherPostSourceType;
  /**
   * A single post-publish comment.
   *
   * @deprecated Use {@link comments} instead. Kept for one major version so
   * existing callers keep compiling; the API refuses a request carrying BOTH,
   * so send one or the other.
   */
  comment?: ICommentRequest;
  /**
   * Up to {@link MAX_POST_COMMENTS_PER_PLATFORM} post-publish comments per platform ({@link MAX_POST_COMMENTS_TOTAL} in all), in the order they
   * post.
   *
   * Each carries its own delay, its own optional image and its own per-platform
   * flags — see {@link ICommentRequest}. **25 credits each**, charged per
   * comment that actually posts; a comment aimed at no enabled platform is
   * dropped before it is charged.
   */
  comments?: ICommentRequest[];
  /**
   * Add the saved default comments (default: **true**).
   *
   * On a workspace post: the workspace's defaults for this post type, plus the
   * account defaults marked `applyToWorkspacePosts`. On an account post: that
   * account's defaults. They are added after `comments`, copied onto the post
   * now, and **charged like any other comment**. Defaults past a platform's
   * ceiling are dropped and reported in the result's `warnings`.
   *
   * Send `false` to add none. When omitted and `comments` already carries a
   * `defaultCommentId`, none are added either. Nothing is added when the plan
   * does not include comments.
   */
  allowPostDefaultComments?: boolean;
  /** Optional caller-supplied tag, persisted on the created post for filtering. */
  tag?: string;
  /** Optional caller-supplied reference ID, persisted on the created post for filtering. */
  refId?: string;
}

export interface IGenerateUploadUrlsRequest {
  thumbFileType?: string;
  videoFileType?: string;
  /**
   * Post type these uploads are for. Sending `"longVideo"` makes the server
   * check plan gating and affordability now, before you spend an hour
   * uploading something that cannot be published. The duration-accurate
   * charge still happens when the post is created.
   */
  postType?: SocialPublisherPostType;
}

/**
 * Simplified options for the unified publish() method
 * This provides a more user-friendly API compared to the detailed IPostSetting
 */
export interface IPublishOptions {
  /**
   * Connected platforms of the workspace to leave out of this post (API ≥ 2026-12-19).
   * An excluded platform needs no config block, is not published to and is not charged.
   * Omitted or empty: every connected platform, as before. Refused when nothing is left.
   */
  excludePlatforms?: ExcludablePlatform[];
  /**
   * Workspace ID (required)
   */
  workspaceId: string;

  /**
   * Video source (required)
   * Can be:
   * - File object (will be uploaded)
   * - Direct video file URL (http://... or https://...)
   *
   * Third-party platform URLs are not supported by the public SDK.
   */
  video: File | string;

  /**
   * Optional thumbnail
   * Can be:
   * - File object (will be uploaded)
   * - URL string (will be used directly)
   */
  thumbnail?: File | string;

  /**
   * YouTube-specific configuration.
   * Required if the workspace has a YouTube account connected.
   */
  youtube?: IYouTubeConfig;

  /**
   * TikTok-specific configuration.
   * Required if the workspace has a TikTok account connected.
   */
  tiktok?: ITikTokConfig;

  /**
   * Facebook Page-specific configuration.
   * Required if the workspace has a Facebook Page connected.
   */
  facebook?: IFacebookPageConfig;

  /**
   * Instagram-specific configuration.
   * Required if the workspace has an Instagram account connected.
   */
  instagram?: IInstagramConfig;
  /** Threads block (5.5.0); see {@link IThreadsVideoConfig}. */
  threads?: IThreadsVideoConfig;
  /** X block (5.5.0); see {@link ITwitterVideoConfig}. */
  twitter?: ITwitterVideoConfig;

  /**
   * Optional scheduling
   * - 'now': Publish immediately (default)
   * - Date: Schedule for specific date/time
   */
  schedule?: "now" | Date;

  /**
   * Optional tag for categorization
   */
  tag?: string;

  /**
   * Optional reference ID for external systems
   */
  refId?: string;

  /**
   * A single post-publish comment.
   *
   * @deprecated Use {@link comments} instead. Kept for one major version so
   * existing callers keep compiling; the API refuses a request carrying BOTH,
   * so send one or the other.
   */
  comment?: ICommentRequest;
  /**
   * Up to {@link MAX_POST_COMMENTS_PER_PLATFORM} post-publish comments per platform ({@link MAX_POST_COMMENTS_TOTAL} in all), in the order they
   * post.
   *
   * Each carries its own delay, its own optional image and its own per-platform
   * flags — see {@link ICommentRequest}. **25 credits each**, charged per
   * comment that actually posts; a comment aimed at no enabled platform is
   * dropped before it is charged.
   */
  comments?: ICommentRequest[];
  /**
   * Add the saved default comments (default: **true**).
   *
   * On a workspace post: the workspace's defaults for this post type, plus the
   * account defaults marked `applyToWorkspacePosts`. On an account post: that
   * account's defaults. They are added after `comments`, copied onto the post
   * now, and **charged like any other comment**. Defaults past a platform's
   * ceiling are dropped and reported in the result's `warnings`.
   *
   * Send `false` to add none. When omitted and `comments` already carries a
   * `defaultCommentId`, none are added either. Nothing is added when the plan
   * does not include comments.
   */
  allowPostDefaultComments?: boolean;
}

/**
 * Options for publishing to an account
 */
export interface IPublishToAccountOptions {
  /**
   * Account ID (required)
   */
  accountId: string;

  /**
   * Video source (required)
   * Can be:
   * - File object (will be uploaded)
   * - Direct video file URL (http://... or https://...)
   *
   * Third-party platform URLs are not supported by the public SDK.
   */
  video: File | string;

  /**
   * Optional thumbnail
   * Can be:
   * - File object (will be uploaded)
   * - URL string (will be used directly)
   */
  thumbnail?: File | string;

  /**
   * YouTube-specific configuration.
   * Required if the workspace has a YouTube account connected.
   */
  youtube?: IYouTubeConfig;

  /**
   * TikTok-specific configuration.
   * Required if the workspace has a TikTok account connected.
   */
  tiktok?: ITikTokConfig;

  /**
   * Facebook Page-specific configuration.
   * Required if the workspace has a Facebook Page connected.
   */
  facebook?: IFacebookPageConfig;

  /**
   * Instagram-specific configuration.
   * Required if the workspace has an Instagram account connected.
   */
  instagram?: IInstagramConfig;
  /** Threads block (5.5.0); required by the API when the account is a Threads account. */
  threads?: IThreadsVideoConfig;
  /** X block (5.5.0); required by the API when the account is an X account. */
  twitter?: ITwitterVideoConfig;

  /**
   * Optional scheduling
   * - 'now': Publish immediately (default)
   * - Date: Schedule for specific date/time
   */
  schedule?: "now" | Date;

  /**
   * Optional tag for categorization
   */
  tag?: string;

  /**
   * Optional reference ID for external systems
   */
  refId?: string;

  /**
   * A single post-publish comment.
   *
   * @deprecated Use {@link comments} instead. Kept for one major version so
   * existing callers keep compiling; the API refuses a request carrying BOTH,
   * so send one or the other.
   */
  comment?: ICommentRequest;
  /**
   * Up to {@link MAX_POST_COMMENTS_PER_PLATFORM} post-publish comments per platform ({@link MAX_POST_COMMENTS_TOTAL} in all), in the order they
   * post.
   *
   * Each carries its own delay, its own optional image and its own per-platform
   * flags — see {@link ICommentRequest}. **25 credits each**, charged per
   * comment that actually posts; a comment aimed at no enabled platform is
   * dropped before it is charged.
   */
  comments?: ICommentRequest[];
  /**
   * Add the saved default comments (default: **true**).
   *
   * On a workspace post: the workspace's defaults for this post type, plus the
   * account defaults marked `applyToWorkspacePosts`. On an account post: that
   * account's defaults. They are added after `comments`, copied onto the post
   * now, and **charged like any other comment**. Defaults past a platform's
   * ceiling are dropped and reported in the result's `warnings`.
   *
   * Send `false` to add none. When omitted and `comments` already carries a
   * `defaultCommentId`, none are added either. Nothing is added when the plan
   * does not include comments.
   */
  allowPostDefaultComments?: boolean;
}

/**
 * Base interface for quick publish options
 * Contains common fields shared across all platform-specific publish methods
 */
export interface IQuickPublishBaseOptions {
  /**
   * Workspace ID (required)
   * The workspace where the post will be created
   */
  workspaceId: string;

  /**
   * Video source (required)
   * Can be:
   * - File object: Will be uploaded to cloud storage
   * - URL string: Direct video file URL for original or authorized content
   *
   * Supported formats: .mp4, .mov, .avi, .mkv, .webm
   */
  video: File | string;

  /**
   * Optional thumbnail image
   * Can be:
   * - File object: Will be uploaded to cloud storage
   * - URL string: Direct image URL
   *
   * If not provided, platforms may auto-generate a thumbnail
   */
  thumbnail?: File | string;

  /**
   * Optional scheduling
   * - 'now': Publish immediately (default)
   * - Date object: Schedule for specific date/time
   *
   * @default 'now'
   */
  schedule?: "now" | Date;

  /**
   * Optional tag for categorization
   * Use this to group and filter posts by custom tags
   *
   * @example 'campaign-2024', 'product-launch', 'seasonal'
   */
  tag?: string;

  /**
   * Optional reference ID for external systems
   * Use this to link posts with your external system's identifiers
   *
   * @example 'external-id-123', 'crm-campaign-456'
   */
  refId?: string;

  /**
   * A single post-publish comment.
   *
   * @deprecated Use {@link comments} instead. Kept for one major version so
   * existing callers keep compiling; the API refuses a request carrying BOTH,
   * so send one or the other.
   */
  comment?: ICommentRequest;
  /**
   * Up to {@link MAX_POST_COMMENTS_PER_PLATFORM} post-publish comments per platform ({@link MAX_POST_COMMENTS_TOTAL} in all), in the order they
   * post.
   *
   * Each carries its own delay, its own optional image and its own per-platform
   * flags — see {@link ICommentRequest}. **25 credits each**, charged per
   * comment that actually posts; a comment aimed at no enabled platform is
   * dropped before it is charged.
   */
  comments?: ICommentRequest[];
  /**
   * Add the saved default comments (default: **true**).
   *
   * On a workspace post: the workspace's defaults for this post type, plus the
   * account defaults marked `applyToWorkspacePosts`. On an account post: that
   * account's defaults. They are added after `comments`, copied onto the post
   * now, and **charged like any other comment**. Defaults past a platform's
   * ceiling are dropped and reported in the result's `warnings`.
   *
   * Send `false` to add none. When omitted and `comments` already carries a
   * `defaultCommentId`, none are added either. Nothing is added when the plan
   * does not include comments.
   */
  allowPostDefaultComments?: boolean;
}

/**
 * Quick publish options for YouTube only
 * Extends base options with YouTube-specific fields
 */
export interface IQuickPublishYouTubeOptions extends IQuickPublishBaseOptions {
  /**
   * Video title (required)
   * Maximum 100 characters
   *
   * @example 'How to Build a Web App in 2024'
   */
  title: string;

  /**
   * Video description (required)
   * Maximum 5000 characters
   * Supports line breaks and URLs
   *
   * @example 'In this tutorial, we will build...'
   */
  description: string;

  /**
   * Video tags (required)
   * Array of keywords for video discovery
   * Maximum 500 characters total
   *
   * @example ['tutorial', 'web development', 'javascript']
   */
  tags: string[];

  /**
   * Whether the video is made for kids
   * Required by YouTube's COPPA compliance
   *
   * @default false
   */
  madeForKids?: boolean;
}

/**
 * Quick publish options for TikTok only
 * Extends base options with TikTok-specific fields
 */
export interface IQuickPublishTikTokOptions extends IQuickPublishBaseOptions {
  /**
   * Video caption (required)
   * Maximum 2200 characters
   * Supports hashtags and mentions
   *
   * @example 'Check out this amazing tutorial! #coding #webdev'
   */
  caption: string;

  /**
   * Privacy level for the video
   * - 'public': Visible to everyone
   * - 'friends': Visible to friends only
   * - 'private': Only visible to you
   *
   * @default 'public'
   */
  privacy_level?: string;

  /**
   * Disable duet feature
   * If true, other users cannot create duets with this video
   *
   * @default false
   */
  disable_duet?: boolean;

  /**
   * Disable stitch feature
   * If true, other users cannot create stitches with this video
   *
   * @default false
   */
  disable_stitch?: boolean;

  /**
   * Disable comments
   * If true, users cannot comment on this video
   *
   * @default false
   */
  disable_comment?: boolean;
}

/**
 * Quick publish options for Facebook only
 * Extends base options with Facebook-specific fields
 */
export interface IQuickPublishFacebookOptions extends IQuickPublishBaseOptions {
  /**
   * Video title (required)
   * Maximum 255 characters
   *
   * @example 'Amazing Product Demo'
   */
  title: string;

  /**
   * Video description (required)
   * Maximum 63,206 characters
   * Supports line breaks, mentions, and hashtags
   *
   * @example 'Check out our new product features...'
   */
  description: string;
}

/**
 * Quick publish options for Instagram only
 * Extends base options with Instagram-specific fields
 */
export interface IQuickPublishInstagramOptions extends IQuickPublishBaseOptions {
  /**
   * Video caption/description (required)
   * Maximum 2,200 characters
   * Supports hashtags and mentions
   *
   * @example 'New video is live! Check it out 🎥 #instagram #video'
   */
  description: string;

  /**
   * Share to Instagram feed
   * If true, video will appear in main feed
   *
   * @default false
   */
  share_to_feed?: boolean;

  /**
   * Publish to both feed and story
   * If true, video will appear in both feed and story
   *
   * @default false
   */
  is_published_to_both_feed_and_story?: boolean;
}

/**
 * Quick publish options for all platforms with universal caption
 * Extends base options with a single caption field used across all platforms
 */
export interface IQuickPublishAllOptions extends IQuickPublishBaseOptions {
  /**
   * Universal caption for all platforms (required)
   * This caption will be used as:
   * - YouTube: title and description
   * - TikTok: caption
   * - Facebook: title and description
   * - Instagram: description
   *
   * Keep it concise for best results across all platforms
   *
   * @example 'Check out my new video!'
   */
  caption: string;
}

export interface IListParams {
  caption?: string;

  numbering?: string;
  currentStatus?: string;
  workspaceId?: string;
  refId?: string;
  tag?: string;
  "youtube.postInfo.isAllow"?: boolean;
  "facebook.postInfo.isAllow"?: boolean;
  "instagram.postInfo.isAllow"?: boolean;
  "tiktok.postInfo.isAllow"?: boolean;
  /**
   * Created on or after this day, `YYYY-MM-DD`. Applied only together with
   * `toDate` (and vice versa): the API ignores a lone bound, and this SDK
   * does not check the pair. Matched on the creation date, in whole UTC days
   * (the API rounds `fromDate` to the start of its UTC day).
   */
  fromDate?: string;
  /**
   * Created on or before this day, `YYYY-MM-DD`. Applied only together with
   * `fromDate` (and vice versa); the API rounds `toDate` to the end of its
   * UTC day.
   */
  toDate?: string;
}

// ─── Long video (up to 60 minutes) ─────────────────────────────────────────

/**
 * Longest video the API accepts for a `longVideo` post: 60 minutes.
 * Exported so callers can check a file before starting an upload, but the
 * server measures the real duration and is the only authority on it.
 */
export const LONG_VIDEO_MAX_DURATION_SECONDS = 3600;

/** One charge unit covers each started 5 minutes of video. */
export const LONG_VIDEO_CREDIT_UNIT_SECONDS = 300;

/**
 * Options for {@link SocialPublisherPostClient.publishLongVideoToWorkspace}.
 *
 * Identical to {@link IPublishOptions} apart from `onProgress` — a 60-minute
 * upload is long enough that a caller needs to report it — and the absence of
 * any duration field. The duration is measured server-side from the file, and
 * the price is derived from that measurement, so a client-supplied duration
 * would be a client-supplied price.
 */
export interface ILongVideoUploadControls {
  /**
   * Called once the upload exists on the server, with its URL.
   *
   * Persist this if you want to resume the same transfer after a crash or a
   * page reload: the ticket expires in minutes, but an upload that already
   * exists resumes by its own URL and is unaffected. Pass it back as
   * `resumeFrom`.
   */
  onUploadUrl?: (uploadUrl: string) => void;

  /**
   * Resume a previous attempt instead of starting a new upload. Use the URL
   * handed to `onUploadUrl` on the earlier run.
   */
  resumeFrom?: string;

  /**
   * Abort the transfer. What has already been uploaded stays on the server and
   * can be resumed with `resumeFrom`; no post is created, so nothing is
   * charged.
   */
  signal?: AbortSignal;

  /**
   * Discard the partial upload when `signal` fires, instead of leaving it
   * resumable.
   *
   * Off by default: in most interfaces "pause" and "cancel" are the same
   * button, and a user who paused a 40-minute video does not expect to start
   * over. Set it where the abort really is final — a closed wizard, a replaced
   * file — so the server stops holding megabytes nobody will claim.
   *
   * Best-effort. A failed termination is not reported, because the server
   * expires abandoned uploads after 24 hours regardless.
   */
  terminateOnAbort?: boolean;
}

export interface IPublishLongVideoOptions extends IPublishOptions, ILongVideoUploadControls {
  /**
   * Called as the upload proceeds, with a percentage.
   *
   * Resumable transfers report per chunk — 8MiB of an hour-long file at a time
   * — so this moves continuously. It falls back to 0 then 100 only on a server
   * without the resumable service, where the single signed PUT would need
   * `XMLHttpRequest` to report anything in between.
   */
  onProgress?: (progress: number) => void;
}

/** Account-targeted counterpart of {@link IPublishLongVideoOptions}. */
export interface IPublishLongVideoToAccountOptions extends IPublishToAccountOptions, ILongVideoUploadControls {
  /** See the note on {@link IPublishLongVideoOptions.onProgress}. */
  onProgress?: (progress: number) => void;
}

/**
 * Re-schedule (or edit) a post that has not published yet.
 *
 * Only posts still pending with a future publish time accept this; anything
 * that has started publishing is refused by the server.
 */
export interface IReschedulePostRequest {
  /** New publish moment. Pass a `Date`, or `"now"` to publish immediately. */
  schedule: "now" | Date;
  /** Optionally replace the caption at the same time. */
  caption?: string;
}

export * from "./text-and-story";
