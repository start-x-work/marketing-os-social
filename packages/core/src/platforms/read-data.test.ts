import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { ManualDataPlatform } from "./manual";
import { readSocialData } from "./read-data";

const sample = {
  schema: "mos-social/data/v1",
  exportedOn: "2026-12-01",
  handle: "example",
  platform: "manual",
  bio: "見本の自己紹介",
  links: ["https://example.com"],
  posts: [
    {
      id: "example-1",
      text: "見本の投稿",
      createdAt: "2026-12-01T00:00:00Z",
      likes: 1,
      reposts: 0,
      replies: 0,
    },
  ],
};

describe("readSocialData", () => {
  it("reads the documented JSON and does not call fetch", async () => {
    const dir = mkdtempSync(path.join(tmpdir(), "mos-social-data-"));
    const file = path.join(dir, "data.json");
    writeFileSync(file, JSON.stringify(sample));
    const calls: string[] = [];
    const original = globalThis.fetch;
    globalThis.fetch = (async () => {
      calls.push("fetch");
      throw new Error("network");
    }) as typeof fetch;
    try {
      const platform = new ManualDataPlatform(file);
      const profile = await platform.getProfile("example");
      expect(profile.bio).toBe("見本の自己紹介");
      expect(platform.describeSource()).toMatchObject({
        kind: "file",
        location: file,
        exportedOn: "2026-12-01",
        count: 1,
      });
      expect(calls).toEqual([]);
    } finally {
      globalThis.fetch = original;
    }
  });

  it("stops when the file is not a known format", () => {
    const dir = mkdtempSync(path.join(tmpdir(), "mos-social-unknown-"));
    const file = path.join(dir, "notes.txt");
    writeFileSync(file, "これは見本ではありません");
    expect(() => readSocialData(file)).toThrow(/推測では読みません/);
  });

  it("does not turn a blank count into zero", () => {
    const dir = mkdtempSync(path.join(tmpdir(), "mos-social-csv-"));
    const file = path.join(dir, "data.csv");
    writeFileSync(
      file,
      [
        "handle,platform,bio,links,exportedOn,id,text,createdAt,likes,reposts,replies",
        "example,manual,見本,,2026-12-01,example-1,見本,2026-12-01T00:00:00Z,,0,0",
      ].join("\n"),
    );
    const data = readSocialData(file);
    expect(data.posts[0]?.likes).toBeNull();
  });
});
