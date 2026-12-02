import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { auditAccount } from "../account/audit";
import { BlueskyPlatform } from "./bluesky";

function jsonResponse(status: number, body: unknown): Response {
  return new Response(JSON.stringify(body), { status });
}

describe("BlueskyPlatform", () => {
  it("uses GET against the public origin only", async () => {
    const calls: Array<{ url: string; method: string }> = [];
    const fetchImpl = async (
      input: string | URL,
      init?: { method?: string },
    ) => {
      const url = String(input);
      calls.push({ url, method: init?.method ?? "" });
      if (url.includes("getProfile")) {
        return jsonResponse(200, {
          handle: "example.bsky.social",
          description: "見本",
          followersCount: 3,
        });
      }
      if (url.includes("getAuthorFeed")) {
        return jsonResponse(200, {
          feed: [
            {
              post: {
                uri: "at://example/post/1",
                likeCount: 2,
                repostCount: 1,
                replyCount: 0,
                record: {
                  text: "見本の投稿",
                  createdAt: "2026-12-01T00:00:00Z",
                },
              },
            },
          ],
        });
      }
      return jsonResponse(200, {
        posts: [
          {
            uri: "at://example/post/1",
            likeCount: 2,
            repostCount: 1,
            replyCount: 0,
          },
        ],
      });
    };

    const platform = new BlueskyPlatform(fetchImpl);
    const audit = await auditAccount(platform, "example.bsky.social");
    const posts = await platform.getPosts("example.bsky.social", 1);
    await platform.getEngagement("at://example/post/1");

    expect(audit.platform).toBe("bluesky");
    expect(audit.source?.kind).toBe("bluesky-public-api");
    expect(posts[0]?.text).toBe("見本の投稿");
    expect(calls.length).toBeGreaterThan(0);
    for (const call of calls) {
      expect(call.method).toBe("GET");
      expect(call.url.startsWith("https://public.api.bsky.app/")).toBe(true);
    }
  });

  it("stops on a rate limit without retrying", async () => {
    let calls = 0;
    const fetchImpl = async () => {
      calls += 1;
      return jsonResponse(429, {});
    };
    const platform = new BlueskyPlatform(fetchImpl);
    await expect(platform.getProfile("example.bsky.social")).rejects.toThrow(
      /回数の制限/,
    );
    expect(calls).toBe(1);
  });

  it("does not call a write method", () => {
    const source = readFileSync(
      new URL("./bluesky.ts", import.meta.url),
      "utf8",
    );
    expect(source).not.toMatch(/method:\s*"POST"/);
    expect(source).not.toMatch(/method:\s*"PUT"/);
    expect(source).not.toMatch(/method:\s*"DELETE"/);
  });
});
