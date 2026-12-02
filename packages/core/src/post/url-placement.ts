export interface UrlPlacementCheck {
  count: number;
  note: string;
}

export function checkUrlPlacement(
  text: string,
  platform: string,
): UrlPlacementCheck {
  const urls = text.match(/https?:\/\/[^\s]+/g) ?? [];
  const counted = ["x", "threads", "instagram"].includes(platform);
  return {
    count: counted ? urls.length : urls.length,
    note: `本文のURLは${urls.length}件です。`,
  };
}
