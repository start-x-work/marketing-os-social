import { CliError } from "@start-x-work/mos-kit";
import { describe, expect, it } from "vitest";
import { ManualDataPlatform } from "./manual";

describe("ManualDataPlatform", () => {
  const platform = new ManualDataPlatform("");

  it("does not return an empty bio as a diagnosis", async () => {
    await expect(platform.getProfile("example")).rejects.toBeInstanceOf(
      CliError,
    );
    try {
      await platform.getProfile("example");
    } catch (error) {
      expect(error).toMatchObject({ code: "E_NO_DATA" });
      expect(error).toBeInstanceOf(CliError);
      if (error instanceof CliError) {
        expect(error.message).not.toContain("bioが空");
      }
    }
  });

  it("does not return fake posts or zero engagement", async () => {
    await expect(platform.getPosts("example")).rejects.toMatchObject({
      code: "E_NO_DATA",
    });
    await expect(platform.getEngagement("1")).rejects.toMatchObject({
      code: "E_NO_DATA",
    });
  });
});
