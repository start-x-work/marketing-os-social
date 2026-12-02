import type { AIProvider } from "@start-x-work/mos-kit";
import { describe, expect, it, vi } from "vitest";
import { evaluatePost } from "./evaluate";

const mockAI: AIProvider = {
  complete: vi.fn().mockResolvedValue(
    JSON.stringify({
      points: [
        { aspect: "hook", note: "書き出しが短い" },
        { aspect: "clarity", note: "主語が一つ" },
        { aspect: "engagement", note: "問いかけが無い" },
      ],
      feedback: ["Strong opening hook"],
    }),
  ),
  embed: vi.fn(),
};

describe("evaluatePost", () => {
  it("returns AI points and a rule point without scores", async () => {
    const result = await evaluatePost(mockAI, "Start your journey today", "x");
    expect(result.text).toBe("Start your journey today");
    expect(result.points.filter((point) => point.source === "ai")).toHaveLength(
      3,
    );
    expect(
      result.points.find((point) => point.aspect === "url-placement"),
    ).toEqual({
      aspect: "url-placement",
      note: "本文のURLは0件です。",
      source: "rule",
    });
    expect(result.missing).toEqual([]);
    expect(result).not.toHaveProperty("scores");
  });

  it("counts body URLs with a rule source and does not fill missing AI aspects with 0", async () => {
    vi.mocked(mockAI.complete).mockResolvedValueOnce(JSON.stringify({}));
    const result = await evaluatePost(
      mockAI,
      "Visit https://example.com/lp now",
      "x",
    );
    expect(result.missing).toEqual(["hook", "clarity", "engagement"]);
    expect(result.points).toEqual([
      {
        aspect: "url-placement",
        note: "本文のURLは1件です。",
        source: "rule",
      },
    ]);
    expect(JSON.stringify(result)).not.toContain(":0");
  });
});
