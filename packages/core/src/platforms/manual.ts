import { CliError } from "@start-x-work/mos-kit";
import type { Engagement, Post, Profile, SocialPlatform } from "./provider";

const NO_DATA =
  "読み取れるデータがありません。`--data <ファイル>` で渡してください（F-30 で対応）";

/**
 * Placeholder for a future local export reader (F-30).
 * v0.1 has no parser, so every read stops instead of looking like an empty profile.
 */
export class ManualDataPlatform implements SocialPlatform {
  constructor(private readonly dataPath: string) {
    void this.dataPath;
  }

  async getProfile(_handle: string): Promise<Profile> {
    throw new CliError(NO_DATA, "E_NO_DATA");
  }

  async getPosts(_handle: string, _limit?: number): Promise<Post[]> {
    throw new CliError(NO_DATA, "E_NO_DATA");
  }

  async getEngagement(_postId: string): Promise<Engagement> {
    throw new CliError(NO_DATA, "E_NO_DATA");
  }
}
