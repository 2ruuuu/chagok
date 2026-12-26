import type { SupabaseClient } from "@supabase/supabase-js";
import type { MatchedMovie } from "./movie";

/** 영화는 movies에 1행씩 (카드 · 관람 리뷰가 참조). 이미 있으면 최신 정보로 덮어씀. 저장한 행의 id, 실패하면 throw */
export const saveMovie = async (
  admin: SupabaseClient,
  movie: Omit<MatchedMovie, "releasedAt"> & { releasedAt: string | null },
): Promise<string> => {
  const { data, error } = await admin
    .from("movies")
    .upsert(
      {
        kobis_code: movie.kobisCode,
        tmdb_id: movie.tmdbId,
        title: movie.title,
        original_title: movie.originalTitle,
        poster_url: movie.poster,
        production_year: movie.productionYear,
        runtime: movie.runtime,
        director: movie.director,
        cast_members: movie.cast,
        grade: movie.grade,
        released_on: movie.releasedAt,
        country: movie.country,
        genres: movie.genres,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "kobis_code" },
    )
    .select("id")
    .single<{ id: string }>();
  if (error) throw error;
  return data.id;
};
