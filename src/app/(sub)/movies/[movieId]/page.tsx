import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import MoviePosterImage from "@/components/movie-poster-image/MoviePosterImage";
import { AGE_ICONS } from "@/constants/age-ratings";
import {
  DEFAULT_REVIEW_SORT,
  isReviewSortValue,
  REVIEW_PREVIEW_COUNT,
} from "@/constants/review-sort";
import { getMovieDetailPage, getMovieRating } from "@/lib/movies/detail";
import { getMovieReviews } from "@/lib/movies/reviews";
import ExpandableText from "./_components/ExpandableText";
import MovieDetailCta from "./_components/MovieDetailCta";
import MovieDetailHeader from "./_components/MovieDetailHeader";
import MovieReviewsSection from "./_components/MovieReviewsSection";
import MovieStats from "./_components/MovieStats";

/** 회원이 쓴 관람 리뷰가 있어서 검색 결과에는 안 나오게 (로그인 없이 볼 수는 있음, privacy.md) */
export const metadata: Metadata = { robots: { index: false } };

/** 출연은 크레딧 순서대로 3명 (시안) */
const CAST_COUNT = 3;

interface DetailSectionProps {
  title: string;
  children: ReactNode;
}

/** 줄거리 · 감독 · 출연: 제목 + 본문 */
const DetailSection = ({ title, children }: DetailSectionProps) => {
  return (
    <section className="flex flex-col gap-2">
      <h2 className="text-body1 font-semibold text-label-normal md:text-heading3">
        {title}
      </h2>
      {children}
    </section>
  );
};

/**
 * 영화 상세 (/movies/[TMDB id]). 검색 결과 · 인기 영화 전체 보기 · 곧 개봉 전체 보기 포스터에서 들어옴
 * 위에서부터 포스터 · 제목 · 정보 / 박스 오피스 · 누적 관객 · 관람객 평점 / 줄거리(더보기) / 감독 / 출연 / 실관람 리뷰 3개 / 하단 고정 [티켓 인증하고 리뷰 쓰기]
 * 반응형: (sub) 가운데 한 열 그대로, 태블릿(md)부터 포스터 160 -> 200(xl 220) · 글자 한 단계 크게. 실관람 리뷰 정렬은 ?sort= (전체보기로 이어짐)
 */
const MovieDetailPage = async ({
  params,
  searchParams,
}: PageProps<"/movies/[movieId]">) => {
  const [{ movieId }, { sort: sortParam }] = await Promise.all([
    params,
    searchParams,
  ]);
  const tmdbId = Number(movieId);
  if (!Number.isInteger(tmdbId) || tmdbId <= 0) notFound();
  const sort = isReviewSortValue(sortParam) ? sortParam : DEFAULT_REVIEW_SORT;

  const [movie, rating, reviews] = await Promise.all([
    getMovieDetailPage(tmdbId),
    getMovieRating(tmdbId),
    getMovieReviews({ tmdbId, sort, limit: REVIEW_PREVIEW_COUNT }),
  ]);
  if (!movie) notFound();

  const info = [
    movie.year,
    movie.country,
    movie.genre,
    movie.runtime && `${movie.runtime}분`,
  ]
    .filter(Boolean)
    .join(" · ");
  const age = movie.ageRating ? AGE_ICONS[movie.ageRating] : null;
  const release = movie.releaseDate
    ? `${movie.releaseDate.replaceAll("-", ".")} 개봉`
    : null;

  return (
    <>
      <MovieDetailHeader />

      <div className="flex flex-col items-center gap-5 pt-5 text-center">
        {/* 아래 제목 글자가 영화 이름을 알려줘서 포스터는 꾸밈용 */}
        <MoviePosterImage
          poster={movie.poster}
          sizes="(min-width: 1440px) 220px, (min-width: 768px) 200px, 160px"
          className="aspect-5/7 w-40 rounded-lg md:w-50 xl:w-55"
        />
        <div className="flex flex-col items-center gap-0.5 md:gap-1">
          <h1 className="text-heading3 font-semibold text-label-normal md:text-heading2">
            {movie.title}
          </h1>
          {info && (
            <p className="text-body2 text-neutral-30 md:text-body1">{info}</p>
          )}
          {(age || release) && (
            <p className="flex items-center gap-1.5 text-body2 text-neutral-30 md:text-body1">
              {age && (
                <Image
                  src={age.icon}
                  alt=""
                  aria-hidden
                  className="size-4.5 shrink-0"
                />
              )}
              {[age?.label, release].filter(Boolean).join(" · ")}
            </p>
          )}
        </div>
      </div>

      <div className="mt-6">
        <MovieStats
          boxOfficeRank={movie.boxOfficeRank}
          audienceTotal={movie.audienceTotal}
          rating={rating}
        />
      </div>

      <div className="mt-8 flex flex-col gap-8">
        {movie.overview && (
          <DetailSection title="줄거리">
            <ExpandableText className="text-body2 text-neutral-10 md:text-body1">
              {movie.overview}
            </ExpandableText>
          </DetailSection>
        )}
        {movie.directors.length > 0 && (
          <DetailSection title="감독">
            <p className="text-body2 text-neutral-10 md:text-body1">
              {movie.directors.join("·")}
            </p>
          </DetailSection>
        )}
        {movie.cast.length > 0 && (
          <DetailSection title="출연">
            <p className="text-body2 text-neutral-10 md:text-body1">
              {movie.cast.slice(0, CAST_COUNT).join("·")}
            </p>
          </DetailSection>
        )}
      </div>

      <div className="mt-8">
        <MovieReviewsSection
          movieId={movieId}
          sort={sort}
          reviews={reviews}
          totalCount={rating?.count ?? null}
        />
      </div>

      <MovieDetailCta />
    </>
  );
};

export default MovieDetailPage;
