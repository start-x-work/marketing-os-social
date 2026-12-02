import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { CliError } from "@start-x-work/mos-kit";
import { describe, expect, it } from "vitest";
import { ManualDataPlatform } from "./manual";

describe("ManualDataPlatform", () => {
  it("does not invent a profile when the file is missing", () => {
    expect(() => new ManualDataPlatform("")).toThrow(CliError);
    try {
      new ManualDataPlatform("");
    } catch (error) {
      expect(error).toBeInstanceOf(CliError);
      if (error instanceof CliError) {
        expect(error.code).toBe("E_INPUT");
        expect(error.message).not.toContain("bioが空");
      }
    }
  });

  it("does not turn a missing reaction count into zero", async () => {
    const dir = mkdtempSync(path.join(tmpdir(), "mos-social-manual-"));
    const file = path.join(dir, "data.json");
    writeFileSync(
      file,
      JSON.stringify({
        schema: "mos-social/data/v1",
        exportedOn: "2026-12-01",
        handle: "example",
        platform: "manual",
        bio: "見本",
        links: [],
        posts: [
          {
            id: "example-1",
            text: "見本",
            createdAt: "2026-12-01T00:00:00Z",
            likes: null,
            reposts: 0,
            replies: 0,
          },
        ],
      }),
    );
    const platform = new ManualDataPlatform(file);
    await expect(platform.getEngagement("example-1")).rejects.toMatchObject({
      code: "E_NO_DATA",
    });
    await expect(platform.getPosts("missing")).rejects.toMatchObject({
      code: "E_INPUT",
    });
  });
});
