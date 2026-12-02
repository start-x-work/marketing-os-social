import {
  auditAccount,
  BlueskyPlatform,
  CliError,
  ManualDataPlatform,
} from "@start-x-work/marketing-os-social-core";
import { defineCommand } from "citty";
import { runSafely } from "../errors";
import { render } from "../output/render";
import { formatArg, parseQuiet, platformArg, quietArg } from "../shared";

const NO_DATA =
  "読み取れるデータがありません。`--data <ファイル>` で見本の JSON か CSV を渡すか、`--platform bluesky` を指定してください";

export default defineCommand({
  meta: {
    name: "account",
    description: "Account and profile audit tools",
  },
  subCommands: {
    audit: defineCommand({
      meta: {
        name: "audit",
        description:
          "Audit account profile (read-only). 手元のファイルか、Bluesky の公開の読み取り口",
      },
      args: {
        handle: {
          type: "positional",
          required: true,
          description: "Account handle to audit",
        },
        data: {
          type: "string",
          description: "Local mos-social/data/v1 JSON or the documented CSV",
        },
        platform: {
          ...platformArg,
          default: "manual",
        },
        format: formatArg,
        quiet: quietArg,
      },
      async run({ args }) {
        await runSafely(async () => {
          const data = args.data === undefined ? "" : String(args.data).trim();
          const platformName = String(args.platform ?? "manual");
          if (data !== "") {
            const result = await auditAccount(
              new ManualDataPlatform(data),
              String(args.handle),
            );
            render(result, args.format, { quiet: parseQuiet(args.quiet) });
            return;
          }
          if (platformName === "bluesky") {
            const result = await auditAccount(
              new BlueskyPlatform(),
              String(args.handle),
            );
            render(result, args.format, { quiet: parseQuiet(args.quiet) });
            return;
          }
          throw new CliError(NO_DATA, "E_NO_DATA");
        });
      },
    }),
  },
});
