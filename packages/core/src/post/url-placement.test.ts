import { describe, expect, it } from "vitest";
import { checkUrlPlacement } from "./url-placement";

describe("checkUrlPlacement", () => {
  it("counts a URL in the body on X", () => {
    const result = checkUrlPlacement("Check out https://example.com/lp", "x");
    expect(result.count).toBe(1);
    expect(result.note).toContain("1件");
  });

  it("counts zero when the body has no URL", () => {
    const result = checkUrlPlacement("Value-first post without links", "x");
    expect(result.count).toBe(0);
  });

  it("still counts URLs on other platforms", () => {
    const result = checkUrlPlacement(
      "Read more at https://example.com",
      "note",
    );
    expect(result.count).toBe(1);
  });
});
