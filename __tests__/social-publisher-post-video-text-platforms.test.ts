/**
 * Threads and X blocks on video posts (5.5.0). Unit tests against a mocked HTTP layer.
 */
import { SOCIAL_PUBLISHER_POST_FEATURES, SocialPublisherPostClient } from "@posty5/social-publisher-post";
import type { IPublishOptions, IThreadsVideoConfig, ITwitterVideoConfig } from "@posty5/social-publisher-post";

type Call = { method: string; url: string; body?: any };

function makeHttp() {
  const calls: Call[] = [];
  return {
    calls,
    createdFrom: "npmPackage",
    get: jest.fn(async (url: string) => (calls.push({ method: "GET", url }), { result: {} })),
    post: jest.fn(async (url: string, body?: any) => (calls.push({ method: "POST", url, body }), { result: { _id: "post_1" } })),
    put: jest.fn(async (url: string, body?: any) => (calls.push({ method: "PUT", url, body }), { result: {} })),
    delete: jest.fn(async (url: string) => (calls.push({ method: "DELETE", url }), { result: {} })),
  } as any;
}

const lastPost = (http: any) => [...http.calls].reverse().find((c: Call) => c.method === "POST");
const VIDEO = "https://cdn.example.com/v.mp4";
const threads: IThreadsVideoConfig = { text: "On Threads", reply_control: "everyone" };
const twitter: ITwitterVideoConfig = { text: "On X", reply_settings: "everyone" };

describe("threads / twitter on video posts", () => {
  it("announces the feature", () => {
    expect(SOCIAL_PUBLISHER_POST_FEATURES).toMatchObject({ excludePlatforms: true, shortVideoTextPlatforms: true });
  });

  it("publishShortVideoToWorkspace forwards both blocks", async () => {
    const http = makeHttp();
    await new SocialPublisherPostClient(http).publishShortVideoToWorkspace({ workspaceId: "w1", video: VIDEO, facebook: { description: "fb" } as any, threads, twitter });
    expect(lastPost(http).body).toMatchObject({ threads, twitter, facebook: { description: "fb" } });
  });

  it("a Threads-only or X-only video counts as a platform configuration", async () => {
    const http = makeHttp();
    const client = new SocialPublisherPostClient(http);
    await expect(client.publishShortVideoToWorkspace({ workspaceId: "w1", video: VIDEO, threads })).resolves.toBeDefined();
    await expect(client.publishShortVideoToWorkspace({ workspaceId: "w1", video: VIDEO } as IPublishOptions)).rejects.toThrow(/at least one platform/);
  });

  it("leaves them out when not given (same body as 5.4.0)", async () => {
    const http = makeHttp();
    await new SocialPublisherPostClient(http).publishShortVideoToWorkspace({ workspaceId: "w1", video: VIDEO, youtube: { title: "t", description: "d", tags: [] } });
    const body = lastPost(http).body;
    expect("threads" in body).toBe(false);
    expect("twitter" in body).toBe(false);
  });

  it("publishLongVideoToWorkspace and the account methods forward them", async () => {
    const http = makeHttp();
    const client = new SocialPublisherPostClient(http);
    await client.publishLongVideoToWorkspace({ workspaceId: "w1", video: VIDEO, twitter });
    expect(lastPost(http).body.twitter).toEqual(twitter);
    await client.publishShortVideoToAccount({ accountId: "a1", video: VIDEO, threads });
    expect(lastPost(http).body.threads).toEqual(threads);
    await client.publishLongVideoToAccount({ accountId: "a1", video: VIDEO, threads });
    expect(lastPost(http).body.threads).toEqual(threads);
  });

  it("a video X block takes no poll (compile time)", () => {
    // @ts-expect-error — polls go on text posts only
    const bad: ITwitterVideoConfig = { text: "x", poll: { options: ["a", "b"] } };
    expect(bad).toBeDefined();
  });
});
