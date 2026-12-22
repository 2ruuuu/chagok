import Image from "next/image";
import Link from "next/link";
import MoviePosterImage from "@/components/movie-poster-image/MoviePosterImage";
import { AGE_ICONS } from "@/constants/age-ratings";
import { getMovieSearchResults } from "@/lib/movies/search";
import type { MovieSearchResult } from "@/lib/movies/types";

const TITLE_ID = "search-results-title";

interface SearchNoticeProps {
  title: string;
  description: string;
}

/** 결과 없음 · 불러오기 실패: 남은 화면 가운데 두 줄 안내 */
const SearchNotice = ({ title, description }: SearchNoticeProps) => {
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-1 text-center">
      <p className="break-all text-body2 font-medium text-label-normal">
        {title}
      </p>
      <p className="text-body3 text-label-alternative">{description}</p>
    </div>
  );
};

interface SearchResultItemProps {
  movie: MovieSearchResult;
}

/** 결과 한 편 (누르면 영화 상세): 왼쪽 포스터, 오른쪽 관람등급 · 제목 / 연도 · 장르 · 러닝타임 / 감독 / 출연 (모르는 줄은 숨김) */
const SearchResultItem = ({ movie }: SearchResultItemProps) => {
  const info = [movie.year, movie.genre, movie.runtime && `${movie.runtime}분`]
    .filter(Boolean)
    .join(" · ");
  const age = movie.ageRating ? AGE_ICONS[movie.ageRating] : null;

  return (
    <li>
      <Link
        href={`/movies/${movie.id}`}
        className="flex gap-4 rounded-lg outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-40 md:gap-5"
      >
        {/* 옆 제목 글자가 영화 이름을 알려줘서 포스터는 꾸밈용 */}
        <MoviePosterImage
          poster={movie.poster}
          sizes="(min-width: 768px) 100px, 88px"
          className="h-31.5 w-22 shrink-0 rounded-lg md:h-35 md:w-25"
        />
        <div className="flex min-w-0 flex-col gap-1.5">
          <h3 className="flex min-w-0 items-center gap-1.5">
            {age && (
              <Image
                src={age.icon}
                alt={age.label}
                className="size-4.5 shrink-0"
              />
            )}
            <span className="truncate text-body1 font-semibold text-label-normal">
              {movie.title}
            </span>
          </h3>
          <div className="flex flex-col text-body2 text-label-neutral">
            {info && <p className="truncate">{info}</p>}
            {movie.director && (
              <p className="flex gap-2">
                <span className="shrink-0">감독</span>
                <span className="truncate">{movie.director}</span>
              </p>
            )}
            {movie.cast.length > 0 && (
              <p className="flex gap-2">
                <span className="shrink-0">출연</span>
                <span className="truncate">{movie.cast.join(", ")}</span>
              </p>
            )}
          </div>
        </div>
      </Link>
    </li>
  );
};

interface SearchResultsProps {
  query: string;
}

/** 검색 결과 (TMDB 제목 검색 상위 10편). 결과 없음 · 불러오기 실패는 가운데 안내 */
const SearchResults = async ({ query }: SearchResultsProps) => {
  const movies = await getMovieSearchResults(query);

  if (movies === null) {
    return (
      <SearchNotice
        title="검색 결과를 불러오지 못했어요"
        description="잠시 후 다시 검색해 주세요"
      />
    );
  }

  if (movies.length === 0) {
    return (
      <SearchNotice
        title={`'${query}'에 대한 검색 결과가 없어요`}
        description="철자를 확인하거나 다른 검색어로 찾아보세요"
      />
    );
  }

  return (
    <section aria-labelledby={TITLE_ID} className="mt-6 flex flex-col gap-5">
      <h2
        id={TITLE_ID}
        className="flex items-center gap-1 text-body1 font-semibold text-label-normal"
      >
        영화
        <span className="text-body2 font-normal text-label-alternative">
          <span className="sr-only">, </span>
          {movies.length}
          <span className="sr-only">편</span>
        </span>
      </h2>
      <ul className="flex flex-col gap-6">
        {movies.map((movie) => (
          <SearchResultItem key={movie.id} movie={movie} />
        ))}
      </ul>
    </section>
  );
};

/** 검색하는 동안: 결과 자리에 회색 줄 3개 */
export const SearchResultsSkeleton = () => {
  return (
    <div aria-busy className="mt-6 flex flex-col gap-5">
      <p className="sr-only">검색하고 있어요</p>
      <div className="h-6 w-14 rounded-xs bg-fill-strong" />
      <ul className="flex flex-col gap-6">
        {[0, 1, 2].map((index) => (
          <li key={index} className="flex gap-4 md:gap-5">
            <div className="h-31.5 w-22 shrink-0 rounded-lg bg-fill-strong md:h-35 md:w-25" />
            <div className="flex flex-1 flex-col gap-2 pt-0.5">
              <div className="h-5 w-2/3 rounded-xs bg-fill-strong" />
              <div className="h-4 w-1/2 rounded-xs bg-fill-normal" />
              <div className="h-4 w-1/3 rounded-xs bg-fill-normal" />
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default SearchResults;
