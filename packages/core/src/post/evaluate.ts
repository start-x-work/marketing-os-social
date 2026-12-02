import type { AIProvider } from "@start-x-work/mos-kit";
import { z } from "zod";
import { parseJsonFromText } from "../json";
import { checkUrlPlacement } from "./url-placement";

export const AI_POST_ASPECTS = ["hook", "clarity", "engagement"] as const;

export type AiPostAspect = (typeof AI_POST_ASPECTS)[number];

export const PostPointSchema = z.object({
  aspect: z.enum([...AI_POST_ASPECTS, "url-placement"]),
  note: z.string().min(1),
  source: z.enum(["ai", "rule"]),
});

export const PostEvalSchema = z.object({
  text: z.string(),
  platform: z.string(),
  points: z.array(PostPointSchema),
  missing: z.array(z.enum(AI_POST_ASPECTS)),
  feedback: z.array(z.string()),
});

export type PostEval = z.infer<typeof PostEvalSchema>;

export async function evaluatePost(
  ai: AIProvider,
  text: string,
  platform = "x",
): Promise<PostEval> {
  const urlCheck = checkUrlPlacement(text, platform);
  const prompt = [
    `${platform} の投稿について、hook, clarity, engagement の観点ごとに、確かめる点を1〜2行で書く。`,
    "点数を付けない。書き換えの案を出さない。",
    "JSON だけを返す。キーは points（{aspect, note} の配列）と feedback（文字列の配列）。",
    `投稿: ${JSON.stringify(text)}`,
  ].join("\n");
  const json = await ai.complete(prompt, { json: true });
  const aiEval = parseJsonFromText<{
    points?: Array<{ aspect?: string; note?: string }>;
    feedback?: string[];
  }>(json);

  const points: PostEval["points"] = [];
  const seen = new Set<AiPostAspect>();
  for (const point of aiEval.points ?? []) {
    if (!isAiAspect(point.aspect) || seen.has(point.aspect)) continue;
    const note = point.note?.trim();
    if (!note) continue;
    seen.add(point.aspect);
    points.push({ aspect: point.aspect, note, source: "ai" });
  }
  points.push({
    aspect: "url-placement",
    note: `本文のURLは${urlCheck.count}件です。`,
    source: "rule",
  });

  return PostEvalSchema.parse({
    text,
    platform,
    points,
    missing: AI_POST_ASPECTS.filter((aspect) => !seen.has(aspect)),
    feedback: aiEval.feedback ?? [],
  });
}

function isAiAspect(value: string | undefined): value is AiPostAspect {
  return AI_POST_ASPECTS.some((aspect) => aspect === value);
}
