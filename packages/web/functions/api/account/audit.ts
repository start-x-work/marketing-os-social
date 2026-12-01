import { CliError } from "@start-x-work/marketing-os-social-core";
import { jsonError } from "../../_shared";

export const onRequestPost: PagesFunction = async () => {
  try {
    throw new CliError(
      "読み取れるデータがありません。`--data <ファイル>` で渡してください（F-30 で対応）",
      "E_NO_DATA",
    );
  } catch (error) {
    return jsonError(error, "Account audit failed");
  }
};
