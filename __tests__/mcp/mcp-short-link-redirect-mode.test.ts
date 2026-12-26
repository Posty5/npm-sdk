import { findTool, route, runTool } from "./mcp-test.helper";

/** The redirect mode on the short-link tools (short-link-redirect-mode). Offline: a stub HttpClient records the requests. */
const LINK = { _id: "sl1", name: "Sale", baseUrl: "https://example.com", templateId: "tpl1", isEnableLandingPage: true, landingPageMode: "auto" };

describe("mcp short-link redirect mode", () => {
  it("short_link_create sends both fields", async () => {
    const { calls } = await runTool("short_link_create", { baseUrl: "https://example.com", templateId: "tpl1", isEnableLandingPage: true, landingPageMode: "auto" }, LINK);
    expect(route(calls[0])).toBe("POST /api/short-link");
    expect(calls[0].body).toMatchObject({ isEnableLandingPage: true, landingPageMode: "auto" });
  });

  it("short_link_update leaves an untouched mode out, so the API keeps it", async () => {
    const { calls } = await runTool("short_link_update", { id: "sl1", version: 0, name: "New" }, LINK);
    const put = calls.find((call) => call.method === "PUT");
    expect(put?.body).not.toHaveProperty("landingPageMode");
    expect(put?.body).not.toHaveProperty("isEnableLandingPage");
  });

  it("refuses an unknown mode", () => {
    expect(findTool("short_link_create").input.safeParse({ baseUrl: "https://example.com", templateId: "tpl1", landingPageMode: "popup" }).success).toBe(false);
  });
});
