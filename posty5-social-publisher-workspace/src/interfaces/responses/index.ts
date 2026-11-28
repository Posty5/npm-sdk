import { IWorkspaceDefaultComment } from "../default-comments";
import { IPaginationResponse } from "@posty5/core";

// ============================================================================
// HELPER INTERFACES
// ============================================================================

// ============================================================================
// RESPONSE INTERFACES
// ============================================================================

export type SocialPublisherAccountStatusType = "active" | "inactive" | "authenticationExpired";

export interface IAccountSampleDetails {
  link: string;
  name: string;
  thumbnail: string;
  platformAccountId: string;
  status: SocialPublisherAccountStatusType;
}

export interface IWorkspaceAccount {
  youtube?: IAccountSampleDetails | any;
  facebook?: IAccountSampleDetails | any;
  instagram?: IAccountSampleDetails | any;
  tiktok?: IAccountSampleDetails | any;
}

export interface IWorkspaceResponse {
  _id: string;
  /** Document version: pass it to versioned writes (`update`, `delete`, ...). */
  __v: number;
  name: string;
  description: string;
  imageUrl?: string;
  account: IWorkspaceAccount;
  /** The comments every new post to this workspace starts with. */
  defaultComments?: IWorkspaceDefaultComment[];
}

export interface IWorkspaceSampleDetails {
  _id: string;
  /** Document version: pass it to versioned writes (`update`, `delete`, ...). */
  __v: number;
  name: string;
  description: string;
  imageUrl?: string; // URL to workspace logo/image
  createdAt: string;
  updatedAt?: string;
  refId?: string;
  tag: string;
}

/**
 * Upload image configuration returned by API
 */
export interface IUploadImageConfig {
  uploadUrl: string;
  imageUrl: string;
}

/**
 * Workspace details with upload config
 */
export interface IWorkspaceWithUploadConfig {
  workspaceId: string;
  uploadImageConfig: IUploadImageConfig | null;
}

export type ISearchWorkspaceResponse = IPaginationResponse<IWorkspaceSampleDetails>;
export type ICreateWorkspaceResponse = IWorkspaceWithUploadConfig; // Returns workspace and upload config
export type IUpdateWorkspaceResponse = IWorkspaceWithUploadConfig; // Returns workspace and upload config
/** What a versioned workspace update answers. */
export interface IUpdateWorkspaceResult {
  _id: string;
  /** The workspace's new version */
  __v: number;
}
export interface IDeleteWorkspaceResponse {
  message?: string;
}

/**
 * Workspace details formatted for new post creation with populated accounts
 */
export interface IWorkspaceForNewPostResponse {
  _id: string;
  /** Document version: pass it to versioned writes (`update`, `delete`, ...). */
  __v: number;
  name: string;
  description: string;
  imageUrl?: string;
  account: IWorkspaceAccount;
}
