import { spawnSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

const repoRoot = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "../../../..",
);

describe("account audit CLI", () => {
  it("prints no diagnosis and exits 1 when there is no data", () => {
    const result = spawnSync(
      process.execPath,
      ["packages/cli/dist/index.cjs", "account", "audit", "example"],
      { cwd: repoRoot, encoding: "utf8" },
    );

    expect(result.status).toBe(1);
    expect(result.stdout ?? "").not.toMatch(/bio|passed|recommendations/);
    expect(result.stderr ?? "").toContain("E_NO_DATA");
    expect(result.stderr ?? "").toContain("読み取れるデータがありません");
    expect(result.stderr ?? "").not.toMatch(/^at /m);
  });
});
