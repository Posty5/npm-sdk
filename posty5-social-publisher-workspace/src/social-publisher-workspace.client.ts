import { HttpClient, IPaginationParams, assertVersion, uploadToR2 } from "@posty5/core";
import {
  ICreateWorkspaceRequest,
  IUpdateWorkspaceRequest,
  IListParams,
  ISearchWorkspaceResponse,
  ICreateWorkspaceResponse,
  IUpdateWorkspaceResponse,
  IDeleteWorkspaceResponse,
  IWorkspaceResponse,
  IWorkspaceForNewPostResponse,
  IUpdateWorkspaceResult,
  CommentPostType,
  IDefaultCommentUploadSlot,
  IResolvedDefaultCommentsResponse,
  ISetDefaultCommentsResult,
  IUploadedDefaultCommentImage,
  IWorkspaceDefaultComment,
} from "./interfaces";

/**
 * Social Publisher Workspace Client
 */
export class SocialPublisherWorkspaceClient {
  private http: HttpClient;
  private basePath = "/api/social-publisher-workspace";

  /**
   * Create client
   * @param http - HttpClient instance
   */
  constructor(http: HttpClient) {
    this.http = http;
  }

  /**
   * Search workspaces
   * @param params - Search filters
   * @param pagination - Pagination options
   */
  async list(params?: IListParams, pagination?: IPaginationParams): Promise<ISearchWorkspaceResponse> {
    const response = await this.http.get<ISearchWorkspaceResponse>(this.basePath, {
      params: {
        ...params,
        ...pagination,
      },
    });
    return response.result!;
  }

  /**
   * Get workspace by ID
   * @param id - Workspace ID
   */
  async get(id: string): Promise<IWorkspaceResponse> {
    const response = await this.http.get<IWorkspaceResponse>(`${this.basePath}/${encodeURIComponent(id)}`);
    return response.result!;
  }

  /**
   * Get workspace details for creating new post
   * @param id - Workspace ID
   * @returns Workspace details with populated account information
   *
   * @example
   * ```typescript
   * const workspace = await client.getForNewPost('workspace-id');
   * console.log(workspace.account.youtube); // YouTube account details
   * console.log(workspace.account.facebook?.status); // Facebook account status
   * ```
   */
  async getForNewPost(id: string): Promise<IWorkspaceForNewPostResponse> {
    const response = await this.http.get<IWorkspaceForNewPostResponse>(`${this.basePath}/${encodeURIComponent(id)}/for-new-post`);
    return response.result!;
  }

  /**
   * Create workspace with optional image upload
   * @param data - Workspace data
   * @param logo - Optional image file (File or Blob)
   * @returns Workspace details
   *
   * @example
   * ```typescript
   * // Create without image
   * const workspace = await client.create({ name: 'My Workspace', description: 'Description' });
   *
   * // Create with image
   * const file = new File([imageBlob], 'logo.png', { type: 'image/png' });
   * const workspace = await client.create(
   *   { name: 'My Workspace', description: 'Description' },
   *   file
   * );
   */
  async create(data: ICreateWorkspaceRequest, logo?: File | Blob): Promise<string> {
    // Step 1: Create workspace and get upload config
    const response = await this.http.post<ICreateWorkspaceResponse>(this.basePath, {
      ...data,
      hasImage: !!logo,
      createdFrom: this.http.createdFrom,
    });

    // Step 2: Upload image if provided
    if (logo && response.result?.uploadImageConfig) {
      await uploadToR2(response.result.uploadImageConfig.uploadUrl, logo, {
        contentType: /*logo instanceof File ? logo.type : 'image/png'*/ "image/png",
      });
    }

    return response.result?.workspaceId!;
  }

  /**
   * Update workspace with optional image upload
   * @param id - Workspace ID
   * @param data - Workspace data
   * @param version - The workspace's `__v` as you read it. A stale one throws `ConflictError`.
   * @param logo - Optional new image file (File or Blob)
   * @returns `{ _id, __v }`, `__v` being the new version
   *
   * @example
   * ```typescript
   * // Update without changing image
   * const ws = await client.get('workspace-id');
   * await client.update('workspace-id', { name: 'New Name', description: 'New Description' }, ws.__v);
   *
   * // Update with new image
   * const file = new File([imageBlob], 'new-logo.png', { type: 'image/png' });
   * await client.update(
   *   'workspace-id',
   */
  async update(id: string, data: IUpdateWorkspaceRequest, version: number, logo?: File | Blob): Promise<IUpdateWorkspaceResult> {
    assertVersion(version);
    // Step 1: Update workspace and get upload config
    const response = await this.http.put<IUpdateWorkspaceResponse>(
      `${this.basePath}/${encodeURIComponent(id)}`,
      {
        ...data,
        hasImage: !!logo,
      },
      { version },
    );

    // Step 2: Upload image if provided
    if (logo && response.result?.uploadImageConfig) {
      await uploadToR2(response.result.uploadImageConfig.uploadUrl, logo, {
        contentType: logo instanceof File ? logo.type : "image/png",
      });
    }

    return { _id: response.result?.workspaceId ?? id, __v: response.version as number };
  }

  /**
   * Delete workspace
   * @param id - Workspace ID
   * @param version - The workspace's `__v` as you read it. A stale one throws `ConflictError`.
   */
  async delete(id: string, version: number): Promise<void> {
    assertVersion(version);
    await this.http.delete<IDeleteWorkspaceResponse>(`${this.basePath}/${encodeURIComponent(id)}`, { version });
  }

  /**
   * The workspace's default comments, in order.
   * @param id - Workspace ID
   */
  async getDefaultComments(id: string): Promise<IWorkspaceDefaultComment[]> {
    const workspace = await this.get(id);
    return workspace.defaultComments ?? [];
  }

  /**
   * Replace the workspace's default comments (at most 10).
   *
   * Send the whole list the workspace should have; an empty list clears it.
   * Every new post to the workspace then starts with the active defaults for
   * its post type, unless the create request sends
   * `allowPostDefaultComments: false`. **Each added comment is charged like any
   * other comment.**
   *
   * @param id - Workspace ID
   * @param comments - The full list
   * @param version - The workspace's `__v` as you read it. A stale one throws `ConflictError`.
   *
   * @example
   * ```typescript
   * const ws = await client.get('workspace-id');
   * await client.setDefaultComments('workspace-id', [
   *   { text: 'Full video on our channel 👉', postTypes: ['shortVideo'] },
   *   { text: 'Thanks for watching!', delayMinutes: 60 },
   * ], ws.__v);
   * ```
   */
  async setDefaultComments(id: string, comments: IWorkspaceDefaultComment[], version: number): Promise<ISetDefaultCommentsResult> {
    assertVersion(version);
    const response = await this.http.put<IWorkspaceDefaultComment[]>(
      `${this.basePath}/${encodeURIComponent(id)}/default-comments`,
      { comments },
      { version },
    );
    return { comments: response.result ?? [], __v: response.version as number };
  }

  /**
   * Signed upload slots for default-comment images, one per file type.
   * Uploading is a paid-plan feature; on a lower plan give the default an `imageUrl` instead.
   * @param id - Workspace ID
   * @param fileTypes - MIME types: image/jpeg, image/png, image/gif or image/webp
   */
  async generateDefaultCommentUploadUrls(id: string, fileTypes: string[]): Promise<IDefaultCommentUploadSlot[]> {
    const response = await this.http.post<IDefaultCommentUploadSlot[]>(
      `${this.basePath}/${encodeURIComponent(id)}/default-comments/upload-urls`,
      { fileTypes },
    );
    return response.result ?? [];
  }

  /**
   * Upload one image for a default comment: a slot, then the bytes.
   * Put the result on a default and save it with {@link setDefaultComments}.
   * @param id - Workspace ID
   * @param image - The image (File or Blob)
   */
  async uploadDefaultCommentImage(id: string, image: File | Blob): Promise<IUploadedDefaultCommentImage> {
    const contentType = image.type || "image/png";
    const [slot] = await this.generateDefaultCommentUploadUrls(id, [contentType]);
    if (!slot?.uploadFileURL) throw new Error("The API did not return an upload slot.");
    await uploadToR2(slot.uploadFileURL, image, { contentType });
    return { imageUrl: slot.fileURL, imageStorageKey: slot.bucketFilePath };
  }

  /**
   * The default comments a new post of `postType` to this workspace would get
   * right now: the workspace's own for that type, then the account defaults
   * marked `applyToWorkspacePosts`. The same rule the create endpoints run.
   *
   * To show them to a user and let them edit the list, send the edited list as
   * the post's `comments` with `allowPostDefaultComments: false`.
   *
   * @param id - Workspace ID
   * @param postType - shortVideo, longVideo, image or text
   */
  async resolveDefaultComments(id: string, postType: CommentPostType): Promise<IResolvedDefaultCommentsResponse> {
    const response = await this.http.get<IResolvedDefaultCommentsResponse>(
      `${this.basePath}/${encodeURIComponent(id)}/default-comments/resolved`,
      { params: { postType } },
    );
    return response.result ?? { comments: [], warnings: [] };
  }
}
