/**
 * `excludePlatforms` (5.4.0): workspace posts can leave connected platforms
 * out. Unit tests against a mocked HTTP layer (no API, no credentials).
 */
import { SOCIAL_PUBLISHER_POST_FEATURES, SocialPublisherPostClient } from "@posty5/social-publisher-post";
import type { ICreateImagePostToWorkspaceRequest, ICreateTextPostToWorkspaceRequest } from "@posty5/social-publisher-post";

type Call = { method: string; url: string; body?: any };

function makeHttp() {
  const calls: Call[] = [];
  const http: any = {
    calls,
    createdFrom: "npmPackage",
    get: jest.fn(async (url: string) => (calls.push({ method: "GET", url }), { result: {} })),
    post: jest.fn(async (url: string, body?: any) => (calls.push({ method: "POST", url, body }), { result: { _id: "post_1" } })),
    put: jest.fn(async (url: string, body?: any) => (calls.push({ method: "PUT", url, body }), { result: {} })),
    delete: jest.fn(async (url: string) => (calls.push({ method: "DELETE", url }), { result: {} })),
  };
  return http;
}

const lastPost = (http: any) => [...http.calls].reverse().find((c: Call) => c.method === "POST");
const YT = { title: "T", description: "D", tags: [] };

describe("excludePlatforms", () => {
  it("announces the feature for callers that support several SDK versions", () => {
    expect(SOCIAL_PUBLISHER_POST_FEATURES.excludePlatforms).toBe(true);
  });

  it("publishShortVideoToWorkspace forwards it", async () => {
    const http = makeHttp();
    await new SocialPublisherPostClient(http).publishShortVideoToWorkspace({ workspaceId: "w1", video: "https://cdn.example.com/v.mp4", youtube: YT, excludePlatforms: ["facebook", "tiktok"] });
    expect(lastPost(http).body.excludePlatforms).toEqual(["facebook", "tiktok"]);
  });

  it("is not sent when omitted or empty (older APIs see the same body as before)", async () => {
    const http = makeHttp();
    const client = new SocialPublisherPostClient(http);
    await client.publishShortVideoToWorkspace({ workspaceId: "w1", video: "https://cdn.example.com/v.mp4", youtube: YT });
    expect("excludePlatforms" in lastPost(http).body).toBe(false);
    await client.publishShortVideoToWorkspace({ workspaceId: "w1", video: "https://cdn.example.com/v.mp4", youtube: YT, excludePlatforms: [] });
    expect("excludePlatforms" in lastPost(http).body).toBe(false);
  });

  it("publishLongVideoToWorkspace forwards it", async () => {
    const http = makeHttp();
    await new SocialPublisherPostClient(http).publishLongVideoToWorkspace({ workspaceId: "w1", video: "https://cdn.example.com/v.mp4", youtube: YT, excludePlatforms: ["instagram"] });
    expect(lastPost(http).body.excludePlatforms).toEqual(["instagram"]);
  });

  it("image and text workspace requests carry it as given", async () => {
    const http = makeHttp();
    const client = new SocialPublisherPostClient(http);
    const image: ICreateImagePostToWorkspaceRequest = { workspaceId: "w1", caption: "c", image: { source: "image-url", externalUrl: "https://cdn.example.com/i.jpg" } as any, excludePlatforms: ["facebook"] };
    await client.createImagePostToWorkspace(image);
    expect(lastPost(http).body.excludePlatforms).toEqual(["facebook"]);
    const text = { workspaceId: "w1", caption: "c", excludePlatforms: ["threads"] } as ICreateTextPostToWorkspaceRequest;
    await client.createTextPostToWorkspace(text);
    expect(lastPost(http).body.excludePlatforms).toEqual(["threads"]);
  });

  it("refuses an unknown platform at compile time", () => {
    // @ts-expect-error — not a platform
    const bad: ICreateImagePostToWorkspaceRequest = { workspaceId: "w1", caption: "c", image: {} as any, excludePlatforms: ["myspace"] };
    expect(bad).toBeDefined();
  });
});
