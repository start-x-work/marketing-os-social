import { CliError } from "@start-x-work/mos-kit";
import type {
  AccountSource,
  Engagement,
  Post,
  Profile,
  SocialPlatform,
} from "./provider";
import { readSocialData, type SocialDataFile } from "./read-data";

/**
 * Reads a local export. v0.1 accepts mos-social/data/v1 JSON and the documented CSV.
 * Anything else stops. This class does not use the network.
 */
export class ManualDataPlatform implements SocialPlatform {
  private readonly data: SocialDataFile;

  constructor(private readonly dataPath: string) {
    this.data = readSocialData(dataPath);
  }

  describeSource(): AccountSource {
    return {
      kind: "file",
      location: this.dataPath,
      exportedOn: this.data.exportedOn,
      count: this.data.posts.length,
    };
  }

  async getProfile(handle: string): Promise<Profile> {
    if (handle !== this.data.handle) {
      throw new CliError(
        `ファイルの handle は ${this.data.handle} です`,
        "E_INPUT",
      );
    }
    return {
      handle: this.data.handle,
      platform: this.data.platform,
      bio: this.data.bio,
      links: [...this.data.links],
    };
  }

  async getPosts(handle: string, limit?: number): Promise<Post[]> {
    if (handle !== this.data.handle) {
      throw new CliError(
        `ファイルの handle は ${this.data.handle} です`,
        "E_INPUT",
      );
    }
    const posts = this.data.posts.map((post) => ({
      id: post.id,
      text: post.text,
      createdAt: post.createdAt,
      engagement: this.engagementOf(post),
    }));
    return limit === undefined ? posts : posts.slice(0, limit);
  }

  async getEngagement(postId: string): Promise<Engagement> {
    const post = this.data.posts.find((item) => item.id === postId);
    if (!post) {
      throw new CliError("その投稿はこのファイルにありません", "E_NO_DATA");
    }
    return this.engagementOf(post);
  }

  private engagementOf(post: SocialDataFile["posts"][number]): Engagement {
    if (post.likes === null || post.reposts === null || post.replies === null) {
      throw new CliError("反応の数がファイルにありません", "E_NO_DATA");
    }
    return {
      likes: post.likes,
      reposts: post.reposts,
      replies: post.replies,
    };
  }
}
