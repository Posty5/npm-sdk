export * from './social-publisher-post.client';
export * from './interfaces';
export * from './resumable-upload';
export * from './types/type';

/**
 * What this SDK version can send, for callers that must work with several
 * versions installed. `excludePlatforms`: workspace posts can leave connected
 * platforms out (5.4.0, needs the API of 2026-12-19). `shortVideoTextPlatforms`:
 * the video publish methods forward `threads` and `twitter` blocks (5.5.0).
 */
export const SOCIAL_PUBLISHER_POST_FEATURES = Object.freeze({ excludePlatforms: true, shortVideoTextPlatforms: true } as const);
// Re-export HttpClient + R2 upload helper so consumers don't have to dig into
// nested node_modules to instantiate the client. Mirrors what users would do
// via `import { HttpClient } from "@posty5/core"`.
export { HttpClient, uploadToR2 } from '@posty5/core';
export type { IHttpClientConfig, IPosty5Config } from '@posty5/core';
