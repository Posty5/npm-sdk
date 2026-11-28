/** A post type that takes comments. Stories take none. */
export type CommentPostType = "shortVideo" | "longVideo" | "image" | "text";

/**
 * One default comment on a workspace.
 *
 * Every new post to the workspace whose type is in `postTypes` (or any type,
 * when it is empty) starts with it, aimed at the platforms flagged here that the
 * workspace has an account on. Posts copy it when they are created, so editing
 * a default never changes a post that already exists. Each comment that is
 * posted is charged like any other comment.
 */
export interface IWorkspaceDefaultComment {
  /** Send it back to edit this default; omit it to add a new one. */
  _id?: string;
  /** 1–2200 characters. */
  text: string;
  /** Only Facebook and Threads render an image on a comment; elsewhere the text posts without it. */
  imageUrl?: string;
  /** `bucketFilePath` from {@link IDefaultCommentUploadSlot}. Only a key under this workspace is accepted. */
  imageStorageKey?: string;
  /** Minutes after the post publishes, 0–1440. Default 0. */
  delayMinutes?: number;
  /** An inactive default is kept but never added. Default true. */
  isActive?: boolean;
  /** The post types this default is added to. Empty means all of them. */
  postTypes?: CommentPostType[];
  /** Default true. */
  postToFacebook?: boolean;
  /** Default true. */
  postToInstagram?: boolean;
  /** Default true. */
  postToYoutube?: boolean;
  /** Default false: TikTok has no comment API, so it is never attempted or charged. */
  postToTiktok?: boolean;
  /** Default true. */
  postToThreads?: boolean;
  /** Default true. */
  postToTwitter?: boolean;
  /** Set by the server: the position in the list. */
  order?: number;
  createdAt?: string;
  updatedAt?: string;
}

/** What `setDefaultComments` answers. */
export interface ISetDefaultCommentsResult {
  /** The saved list, in order. */
  comments: IWorkspaceDefaultComment[];
  /** The workspace's new version: pass it to the next versioned write. */
  __v: number;
}

/** One signed slot for a default-comment image. */
export interface IDefaultCommentUploadSlot {
  /** Send it as the default's `imageStorageKey`. */
  bucketFilePath: string;
  /** The image's public URL once uploaded: send it as the default's `imageUrl`. */
  fileURL: string;
  /** Where to PUT the bytes. */
  uploadFileURL: string;
}

/** An uploaded default-comment image, ready to put on a default. */
export interface IUploadedDefaultCommentImage {
  imageUrl: string;
  imageStorageKey: string;
}

/** Why some defaults would not be added: a platform (or the post) was already at its comment ceiling. */
export interface IDefaultCommentWarning {
  code: "DEFAULT_COMMENTS_TRUNCATED" | string;
  /** The platform whose ceiling was hit, or `all` for the post's total ceiling. */
  platform: string;
  dropped: number;
}

/** One comment a new post would get, in the shape a create request's `comments[]` takes. */
export interface IResolvedDefaultComment {
  text: string;
  imageUrl?: string;
  imageStorageKey?: string;
  delayMinutes?: number;
  defaultCommentId: string;
  defaultCommentSource: "workspace" | "account";
  postToFacebook?: boolean;
  postToInstagram?: boolean;
  postToYoutube?: boolean;
  postToTiktok?: boolean;
  postToThreads?: boolean;
  postToTwitter?: boolean;
}

/** What `resolveDefaultComments` answers. */
export interface IResolvedDefaultCommentsResponse {
  comments: IResolvedDefaultComment[];
  warnings: IDefaultCommentWarning[];
}
