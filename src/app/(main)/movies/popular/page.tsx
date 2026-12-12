import Link from "next/link";
import BackButton from "@/components/back-button/BackButton";
import MoviePosterImage from "@/components/movie-poster-image/MoviePosterImage";
import { cn } from "@/lib/cn";
import { formatAudience } from "@/lib/movies/format";
import { getBoxOffice } from "@/lib/movies/home";
import type { PopularMovie } from "@/lib/movies/types";

/** 이 순위까지 숫자를 흰색으로 (그 아래는 회색) */
const HIGHLIGHT_RANK = 3;

/**
 * 요즘 인기 있는 영화 (홈 "요즘 인기 있는 🔥" 전체 보기): KOBIS 일별 박스오피스 1~10위.
 * 영화를 눌러도 동작 없음 (영화 상세 페이지 없음)
 * 반응형 (시안 없이 만든 것, 폭 · 좌우 여백은 (main)/layout.tsx)
 * - 태블릿(md): 한 줄 목록 그대로, 포스터 · 글자만 한 단계 크게 (768에서 2열이면 제목이 많이 잘려서)
 * - 데스크톱(xl): 같은 크기로 2열(1~5위 · 6~10위), 제목 왼쪽 heading1
 */
const PopularMoviesPage = async () => {
  const { date, movies } = await getBoxOffice();

  return (
    <>
      {/* 홈 하위 화면이라 데스크톱에서도 뒤로가기 유지, 제목만 왼쪽 heading1 (PageHeader와 같은 규칙) */}
      <header className="relative flex h-14 items-center justify-center xl:h-auto xl:justify-start xl:gap-3 xl:pt-10">
        <BackButton className="absolute left-0 size-6 xl:static" />
        <h1 className="text-heading3 font-semibold text-static-white xl:text-heading1">
          요즘 인기 있는 영화
        </h1>
      </header>
      {movies.length > 0 ? (
        <>
          <div className="mt-7 flex items-center justify-between gap-3 text-caption1 text-neutral-50 md:text-label2 xl:mt-2">
            {/* KOBIS 일별 박스오피스는 하루 단위라 시각 없이 날짜만 */}
            {date && <p>{date.replaceAll("-", ".")} 기준</p>}
            <p className="ml-auto">
              <span className="sr-only">출처: </span>
              영화진흥위원회 통합전산망
            </p>
          </div>
          <ol
            aria-label="박스오피스 순위"
            // 데스크톱(xl): 세로로 먼저 채움 → 왼쪽 1~5위, 오른쪽 6~10위
            className="mt-6 divide-y divide-line-normal md:mt-7 xl:mt-8 xl:grid xl:auto-cols-fr xl:grid-flow-col xl:grid-rows-5 xl:gap-x-10"
          >
            {movies.map((movie) => (
              <MovieRow key={movie.id} movie={movie} />
            ))}
          </ol>
        </>
      ) : (
        <p className="flex flex-1 items-center justify-center py-20 text-body2 text-neutral-40 md:text-body1">
          박스오피스 정보를 불러오지 못했어요.
        </p>
      )}
    </>
  );
};

interface MovieRowProps {
  movie: PopularMovie;
}

/**
 * 순위(왼쪽 정렬) · 포스터 90×126(5:7) · 제목 · 개봉일 · 장르 · 상영시간 · 누적 관객수
 * 모바일 값은 시안 캡처로 잰 것 -> 시안과 대조 필요
 * 태블릿 · 데스크톱(md~): 포스터 100×140 · 순위 heading1 · 제목 body1 · 정보 label2 (홈 데스크톱 인기 영화와 같은 단계)
 */
const MovieRow = ({ movie }: MovieRowProps) => {
  const info = [
    movie.openDate && `${movie.openDate.replaceAll("-", ".")} 개봉`,
    movie.genre,
    movie.runtime && `${movie.runtime}분`,
  ]
    .filter(Boolean)
    .join(" · ");

  return (
    // 데스크톱 2열: 왼쪽 열 마지막(5위) 아래 줄은 지워서 오른쪽 열(10위)과 맞춤
    <li className="flex items-center py-4 md:py-5 xl:nth-5:border-b-0">
      <span
        className={cn(
          "w-5 shrink-0 text-heading2 md:w-7 md:text-heading1",
          movie.rank <= HIGHLIGHT_RANK
            ? "text-static-white"
            : "text-neutral-20",
        )}
      >
        <span className="sr-only">순위 </span>
        {movie.rank}
      </span>
      {/* 포스터를 누르면 영화 상세 (TMDB에서 못 찾은 영화는 이동 없음). 제목이 옆에 있으므로 포스터 자체는 꾸밈용 */}
      {movie.tmdbId ? (
        <Link
          href={`/movies/${movie.tmdbId}`}
          aria-label={`${movie.title} 상세`}
          className="ml-2.5 shrink-0 rounded-md outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-40 md:ml-3"
        >
          <MoviePosterImage
            poster={movie.poster}
            sizes="(min-width: 768px) 100px, 90px"
            className="h-31.5 w-22.5 rounded-md md:h-35 md:w-25"
          />
        </Link>
      ) : (
        <MoviePosterImage
          poster={movie.poster}
          sizes="(min-width: 768px) 100px, 90px"
          className="ml-2.5 h-31.5 w-22.5 shrink-0 rounded-md md:ml-3 md:h-35 md:w-25"
        />
      )}
      <div className="ml-4 flex min-w-0 flex-col gap-1 md:ml-5 md:gap-1.5">
        <h2 className="truncate text-label2 text-static-white md:text-body1 md:font-semibold">
          {movie.title}
        </h2>
        {info && (
          <p className="truncate text-caption1 text-neutral-15 md:text-label2">
            {info}
          </p>
        )}
        {movie.audienceTotal !== null && (
          // 폭이 좁아도 두 줄로 꺾이지 않게 (넘치면 끝을 … 처리)
          <p className="flex gap-2 whitespace-nowrap text-caption1 md:text-label2">
            <span className="shrink-0 text-neutral-15">누적 관객수</span>
            <span className="truncate text-neutral-5">
              {formatAudience(movie.audienceTotal)}
            </span>
          </p>
        )}
      </div>
    </li>
  );
};

export default PopularMoviesPage;
