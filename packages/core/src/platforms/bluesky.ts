import { CliError } from "@start-x-work/mos-kit";
import type { Engagement, Post, Profile, SocialPlatform } from "./provider";

/** 利用者が URL を渡せない、公式の公開の読み取り口。2026-12-02 に鍵なしで応答することを確かめた。 */
export const BLUESKY_PUBLIC_ORIGIN = "https://public.api.bsky.app";

const MAX_POSTS = 100;

type FetchLike = (
  input: string | URL,
  init?: { method?: string; redirect?: "manual" },
) => Promise<Response>;

function asRecord(value: unknown): Record<string, unknown> | null {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  return value as Record<string, unknown>;
}

export class BlueskyPlatform implements SocialPlatform {
  constructor(private readonly fetchImpl: FetchLike = fetch) {}

  describeSource(): {
    kind: "bluesky-public-api";
    location: string;
    exportedOn: null;
    count: null;
  } {
    return {
      kind: "bluesky-public-api",
      location: BLUESKY_PUBLIC_ORIGIN,
      exportedOn: null,
      count: null,
    };
  }

  private async getJson(pathAndQuery: string): Promise<unknown> {
    const url = new URL(pathAndQuery, BLUESKY_PUBLIC_ORIGIN);
    if (url.origin !== BLUESKY_PUBLIC_ORIGIN) {
      throw new CliError("取得先が公開の口ではありません", "E_INPUT");
    }
    const response = await this.fetchImpl(url, {
      method: "GET",
      redirect: "manual",
    });
    if (response.status === 429) {
      throw new CliError(
        "Bluesky の回数の制限に当たりました。待たずに止まります。時間を置いて再度実行してください。",
        "E_RATE_LIMIT",
      );
    }
    if (response.status >= 300 && response.status < 400) {
      throw new CliError(
        "Bluesky の公開の口が別の宛先へ移そうとしました。追わずに止まります。",
        "E_FETCH",
      );
    }
    if (!response.ok) {
      throw new CliError(
        `Bluesky から読み取れませんでした（status ${response.status}）`,
        "E_FETCH",
      );
    }
    return response.json();
  }

  async getProfile(handle: string): Promise<Profile> {
    const body = asRecord(
      await this.getJson(
        `/xrpc/app.bsky.actor.getProfile?actor=${encodeURIComponent(handle)}`,
      ),
    );
    if (!body || typeof body.handle !== "string") {
      throw new CliError("Bluesky のプロフィールの形が違います", "E_FETCH");
    }
    return {
      handle: body.handle,
      platform: "bluesky",
      bio: typeof body.description === "string" ? body.description : "",
      links: [],
      followerCount:
        typeof body.followersCount === "number"
          ? body.followersCount
          : undefined,
    };
  }

  async getPosts(handle: string, limit = 20): Promise<Post[]> {
    if (!Number.isInteger(limit) || limit < 1 || limit > MAX_POSTS) {
      throw new CliError(
        `投稿の件数は 1 から ${MAX_POSTS} までです`,
        "E_INPUT",
      );
    }
    const body = asRecord(
      await this.getJson(
        `/xrpc/app.bsky.feed.getAuthorFeed?actor=${encodeURIComponent(handle)}&limit=${limit}`,
      ),
    );
    const feed = body?.feed;
    if (!Array.isArray(feed)) {
      throw new CliError("Bluesky の投稿の形が違います", "E_FETCH");
    }
    return feed.map((item) => this.readPost(item));
  }

  async getEngagement(postId: string): Promise<Engagement> {
    const body = asRecord(
      await this.getJson(
        `/xrpc/app.bsky.feed.getPosts?uris=${encodeURIComponent(postId)}`,
      ),
    );
    const posts = body?.posts;
    const first = Array.isArray(posts) ? posts[0] : undefined;
    if (!first) {
      throw new CliError(
        "その投稿は Bluesky から読み取れませんでした",
        "E_NO_DATA",
      );
    }
    return this.readEngagement(first);
  }

  private readPost(item: unknown): Post {
    const entry = asRecord(item);
    const post = asRecord(entry?.post);
    const record = asRecord(post?.record);
    if (!post || typeof post.uri !== "string" || !record) {
      throw new CliError("Bluesky の投稿の形が違います", "E_FETCH");
    }
    if (
      typeof record.text !== "string" ||
      typeof record.createdAt !== "string"
    ) {
      throw new CliError("Bluesky の投稿の形が違います", "E_FETCH");
    }
    return {
      id: post.uri,
      text: record.text,
      createdAt: record.createdAt,
      engagement: this.readEngagement(post),
    };
  }

  private readEngagement(value: unknown): Engagement {
    const post = asRecord(value);
    if (
      !post ||
      typeof post.likeCount !== "number" ||
      typeof post.repostCount !== "number" ||
      typeof post.replyCount !== "number"
    ) {
      throw new CliError("Bluesky の反応の数がありません", "E_FETCH");
    }
    return {
      likes: post.likeCount,
      reposts: post.repostCount,
      replies: post.replyCount,
    };
  }
}
