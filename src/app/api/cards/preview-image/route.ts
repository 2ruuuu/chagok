import { NextResponse } from "next/server";
import { renderCardImage } from "@/lib/card-image/render";
import { CARD_TIERS, type CardTier } from "@/lib/cards/tier";
import { getPopularMovies } from "@/lib/movies/home";

/** 등급별 예시 명판 (포맷 · 극장) */
const SAMPLE_PLATES: Record<CardTier, { format: string; theater: string }> = {
  standard: { format: "2D", theater: "CGV 연남" },
  bronze: { format: "4DX", theater: "CGV 왕십리" },
  silver: { format: "SCREENX", theater: "CGV 영등포" },
  gold: { format: "ULTRA 4DX", theater: "CGV 왕십리" },
  diamond: { format: "DOLBY CINEMA", theater: "메가박스 코엑스" },
  red: { format: "IMAX", theater: "CGV 용산아이파크몰" },
};

const isCardTier = (value: string | null): value is CardTier =>
  CARD_TIERS.some((tier) => tier === value);

/**
 * 공유 이미지 디자인 확인용 (개발 모드에서만, 로그인 없이). 박스오피스 1위 영화로 그림
 * http://localhost:3000/api/cards/preview-image?tier=red (tier: standard · bronze · silver · gold · diamond · red, 없으면 standard)
 */
export async function GET(request: Request) {
  if (process.env.NODE_ENV !== "development") {
    return NextResponse.json({ error: "Not Found" }, { status: 404 });
  }

  const tierParam = new URL(request.url).searchParams.get("tier");
  const tier = isCardTier(tierParam) ? tierParam : "standard";

  try {
    const [movie] = await getPopularMovies();
    return await renderCardImage({
      title: movie?.title ?? "호프",
      posterUrl: typeof movie?.poster === "string" ? movie.poster : null,
      releasedAt: "2026.07.15.",
      country: "한국",
      genres: movie?.genre ? [movie.genre] : ["SF", "스릴러"],
      tier,
      ...SAMPLE_PLATES[tier],
    });
  } catch (error) {
    // 개발용이라 원인을 그대로 보여줌
    return NextResponse.json({ error: String(error) }, { status: 500 });
  }
}
