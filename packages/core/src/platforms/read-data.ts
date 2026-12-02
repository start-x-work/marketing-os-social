import { readFileSync } from "node:fs";
import { CliError } from "@start-x-work/mos-kit";
import { z } from "zod";

export const SOCIAL_DATA_SCHEMA = "mos-social/data/v1" as const;

const PostSchema = z.strictObject({
  id: z.string().min(1),
  text: z.string(),
  createdAt: z.string().min(1),
  likes: z.number().nullable(),
  reposts: z.number().nullable(),
  replies: z.number().nullable(),
});

export const SocialDataSchema = z.strictObject({
  schema: z.literal(SOCIAL_DATA_SCHEMA),
  exportedOn: z.string().min(1),
  handle: z.string().min(1),
  platform: z.string().min(1),
  bio: z.string(),
  links: z.array(z.string()),
  posts: z.array(PostSchema),
});

export type SocialDataFile = z.infer<typeof SocialDataSchema>;

const CSV_HEADER = [
  "handle",
  "platform",
  "bio",
  "links",
  "exportedOn",
  "id",
  "text",
  "createdAt",
  "likes",
  "reposts",
  "replies",
] as const;

const UNKNOWN = "形式が分からないため、推測では読みません";

function fail(message: string): never {
  throw new CliError(message, "E_INPUT");
}

function parseCsv(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let quoted = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (quoted) {
      if (ch === '"') {
        if (text[i + 1] === '"') {
          cell += '"';
          i += 1;
        } else {
          quoted = false;
        }
      } else {
        cell += ch;
      }
      continue;
    }
    if (ch === '"') {
      quoted = true;
    } else if (ch === ",") {
      row.push(cell);
      cell = "";
    } else if (ch === "\n" || ch === "\r") {
      if (ch === "\r" && text[i + 1] === "\n") i += 1;
      row.push(cell);
      cell = "";
      if (row.some((value) => value.length > 0)) rows.push(row);
      row = [];
    } else {
      cell += ch;
    }
  }
  if (cell.length > 0 || row.length > 0) {
    row.push(cell);
    if (row.some((value) => value.length > 0)) rows.push(row);
  }
  return rows;
}

function numberOrNull(raw: string, where: string): number | null {
  const trimmed = raw.trim();
  if (trimmed === "") return null;
  if (!/^-?\d+(\.\d+)?$/.test(trimmed)) {
    fail(`${where} は数として読めません`);
  }
  return Number(trimmed);
}

function sameCell(
  rows: string[][],
  index: number,
  label: string,
  allowEmpty = false,
): string {
  const first = rows[0]?.[index] ?? "";
  if (!allowEmpty && first.trim() === "") {
    fail(`CSV の ${label} が空です`);
  }
  for (const row of rows) {
    if ((row[index] ?? "") !== first)
      fail(`CSV の ${label} が行ごとに違います`);
  }
  return first;
}

function fromCsv(text: string): SocialDataFile {
  const table = parseCsv(text);
  const header = table[0];
  if (!header || header.join(",") !== CSV_HEADER.join(",")) {
    fail(UNKNOWN);
  }
  const body = table.slice(1);
  if (body.length === 0) fail("CSV にデータ行がありません");
  const posts = body
    .filter((row) => row[5]?.trim())
    .map((row, index) => ({
      id: row[5].trim(),
      text: row[6] ?? "",
      createdAt:
        row[7]?.trim() || fail(`CSV ${index + 2} 行目の createdAt が空です`),
      likes: numberOrNull(row[8] ?? "", `CSV ${index + 2} 行目の likes`),
      reposts: numberOrNull(row[9] ?? "", `CSV ${index + 2} 行目の reposts`),
      replies: numberOrNull(row[10] ?? "", `CSV ${index + 2} 行目の replies`),
    }));
  const data = {
    schema: SOCIAL_DATA_SCHEMA,
    handle: sameCell(body, 0, "handle"),
    platform: sameCell(body, 1, "platform"),
    bio: sameCell(body, 2, "bio", true),
    links: sameCell(body, 3, "links", true)
      .split("|")
      .map((link) => link.trim())
      .filter((link) => link.length > 0),
    exportedOn: sameCell(body, 4, "exportedOn"),
    posts,
  };
  const parsed = SocialDataSchema.safeParse(data);
  if (!parsed.success) fail(UNKNOWN);
  return parsed.data;
}

function fromJson(text: string): SocialDataFile {
  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    fail(UNKNOWN);
  }
  const schema = (parsed as { schema?: unknown } | null)?.schema;
  if (schema !== SOCIAL_DATA_SCHEMA) fail(UNKNOWN);
  const result = SocialDataSchema.safeParse(parsed);
  if (!result.success) {
    fail(
      `見本の JSON の形が違います: ${result.error.issues
        .map((issue) => issue.path.join(".") || issue.message)
        .join(" / ")}`,
    );
  }
  return result.data;
}

/** 見本の JSON か、決まった列の CSV だけ読む。それ以外は推測しない。 */
export function readSocialData(file: string): SocialDataFile {
  let text: string;
  try {
    text = readFileSync(file, "utf8");
  } catch {
    throw new CliError(`ファイルを読めません: ${file}`, "E_INPUT");
  }
  const trimmed = text.trimStart();
  if (trimmed.startsWith("{")) return fromJson(text);
  if (trimmed.startsWith("handle,")) return fromCsv(text);
  fail(UNKNOWN);
}
