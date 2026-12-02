export interface PromoRatioCheck {
  ratio: number | null;
  count: number | null;
  total: number;
  note: string;
  warnings: string[];
}

export function checkPromoRatio(posts: { type: string }[]): PromoRatioCheck {
  if (posts.length === 0) {
    return {
      ratio: null,
      count: null,
      total: 0,
      note: "投稿が無いので比率は計算できません。",
      warnings: [],
    };
  }

  const promoCount = posts.filter((p) => p.type === "promotional").length;
  const ratio = promoCount / posts.length;
  const note = `販促投稿は ${promoCount} / ${posts.length} 件です。`;
  const warnings = ratio > 0.1 ? [note] : [];

  return { ratio, count: promoCount, total: posts.length, note, warnings };
}
