import { CliError } from "@start-x-work/marketing-os-social-core";
import { defineCommand } from "citty";
import { runSafely } from "../errors";
import { formatArg, platformArg, quietArg } from "../shared";

const NO_DATA =
  "読み取れるデータがありません。`--data <ファイル>` で渡してください（F-30 で対応）";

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
          "Audit account profile (read-only). v0.1 は手元のデータが必要",
      },
      args: {
        handle: {
          type: "positional",
          required: true,
          description: "Account handle to audit",
        },
        data: {
          type: "string",
          description: "Local export file (readable in F-30)",
        },
        platform: {
          ...platformArg,
          default: "manual",
        },
        format: formatArg,
        quiet: quietArg,
      },
      async run() {
        await runSafely(async () => {
          throw new CliError(NO_DATA, "E_NO_DATA");
        });
      },
    }),
  },
});
