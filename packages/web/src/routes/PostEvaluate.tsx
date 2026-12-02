import { useMutation } from "@tanstack/react-query";
import { useState } from "react";
import { FeatureHeader } from "../components/FeatureHeader";
import { FeedbackList } from "../components/IssueList";
import { Button } from "../components/ui/Button";
import { Card } from "../components/ui/Card";
import { Textarea } from "../components/ui/Textarea";
import { evaluatePost } from "../lib/api";

export function PostEvaluate() {
  const [text, setText] = useState("Marketing-OS で意思決定を構造化する。");
  const [platform, setPlatform] = useState("x");
  const evaluate = useMutation({
    mutationFn: () => evaluatePost({ text, platform }),
  });

  return (
    <div>
      <FeatureHeader
        eyebrow="Post"
        title="投稿を評価"
        description="AI の確かめる点と、規則で数えた URL の件数を分けて出します。点数は付けません。新しい投稿文の生成は行いません。"
      />
      <Card className="mb-8">
        <form
          className="grid gap-4"
          onSubmit={(event) => {
            event.preventDefault();
            evaluate.mutate();
          }}
        >
          <Textarea
            value={text}
            onChange={(event) => setText(event.target.value)}
            rows={6}
            required
          />
          <label className="grid gap-2 text-sm">
            <span className="text-slate-muted">Platform</span>
            <select
              className="rounded-xl border border-border px-4 py-3"
              value={platform}
              onChange={(event) => setPlatform(event.target.value)}
            >
              <option value="x">X</option>
              <option value="threads">Threads</option>
              <option value="instagram">Instagram</option>
            </select>
          </label>
          <Button type="submit" disabled={evaluate.isPending}>
            {evaluate.isPending ? "評価中..." : "投稿を評価する"}
          </Button>
        </form>
      </Card>
      {evaluate.error instanceof Error && (
        <Card className="mb-6 border-danger text-danger">
          {evaluate.error.message}
        </Card>
      )}
      {evaluate.data && (
        <div className="space-y-6">
          <Card>
            <h2 className="text-xl font-light text-slate">確かめる点</h2>
            <ul className="mt-5 space-y-3">
              {evaluate.data.points.map((point) => (
                <li
                  key={`${point.source}-${point.aspect}`}
                  className="rounded-2xl border border-border px-4 py-3"
                >
                  <p className="text-sm text-slate-muted">
                    {point.aspect} · {point.source === "rule" ? "規則" : "AI"}
                  </p>
                  <p className="mt-1 text-slate">{point.note}</p>
                </li>
              ))}
            </ul>
          </Card>
          {evaluate.data.missing.length > 0 && (
            <Card>
              <h2 className="text-xl font-light text-slate">
                AI が返しませんでした
              </h2>
              <p className="mt-3 text-slate">
                {evaluate.data.missing.join(", ")}
              </p>
            </Card>
          )}
          <FeedbackList items={evaluate.data.feedback} />
        </div>
      )}
    </div>
  );
}
