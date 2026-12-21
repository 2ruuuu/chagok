import Link from "next/link";
import { buttonVariants } from "@/components/button/Button";
import HorizontalScroll from "@/components/horizontal-scroll/HorizontalScroll";
import MoviePosterImage from "@/components/movie-poster-image/MoviePosterImage";
import { POPULAR_MOVIES_HREF } from "@/constants/nav";
import { cn } from "@/lib/cn";
import { formatAudience } from "@/lib/movies/format";
import type { PopularMovie } from "@/lib/movies/types";
import SectionHeader from "./SectionHeader";

const TITLE_ID = "popular-movies-title";

interface PopularMoviesProps {
  movies: PopularMovie[];
}

/**
 * 홈 네 번째 섹션: 요즘 인기 있는 영화 (KOBIS 일별 박스오피스, 2줄 가로 캐러셀).
 * 순위는 세로로 먼저 채움 → 1·2가 첫 줄, 3·4가 다음 줄 (grid-flow-col)
 * 데스크톱(xl)은 5줄 2열 그리드 (왼쪽 1~5위, 오른쪽 6~10위)
 */
const PopularMovies = ({ movies }: PopularMoviesProps) => {
  return (
    // 데스크톱(xl)은 홈 오른쪽 칸 맨 위라 위 간격 없음
    <section
      aria-labelledby={TITLE_ID}
      className="mt-15 flex flex-col gap-5 xl:mt-0"
    >
      <SectionHeader
        id={TITLE_ID}
        title="요즘 인기 있는 🔥"
        href={POPULAR_MOVIES_HREF}
      />
      {movies.length > 0 ? (
        <HorizontalScroll
          aria-label="요즘 인기 있는 영화"
          // 시안: 항목 247×126, 열 간격 32, 줄 간격 32 (순위 칸을 14 -> 20으로 넓혀서 항목은 253, "10"이 안 넘치게)
          // 태블릿(md): 항목 300, 장르 · 상영 시간이 안 잘리게
          // 데스크톱(xl): 가로 스크롤 대신 2열(1~5위 · 6~10위)로 전부 보여줌 (마우스로는 가로 스크롤이 불편)
          // 포스터 100×150 · 글자도 한 단계 크게 (곧 개봉 그리드와 밀도 맞춤)
          className="grid auto-cols-63.25 grid-flow-col grid-rows-2 gap-x-8 gap-y-8 md:auto-cols-75 xl:auto-cols-fr xl:grid-rows-5 xl:gap-y-6 xl:overflow-visible"
        >
          {movies.map((movie) => (
            <li
              key={movie.id}
              className="flex snap-start items-center gap-4 xl:gap-5"
            >
              <span className="w-5 shrink-0 text-center text-heading2 text-static-white xl:w-7 xl:text-heading1">
                <span className="sr-only">순위 </span>
                {movie.rank}
              </span>
              {/* 제목이 옆에 있으므로 포스터는 꾸밈용 */}
              <MoviePosterImage
                poster={movie.poster}
                sizes="(min-width: 1440px) 100px, 88px"
                className="h-31.5 w-22 shrink-0 rounded-lg xl:h-37.5 xl:w-25"
              />
              <div className="flex min-w-0 flex-col gap-1 xl:gap-1.5">
                <h3 className="truncate text-label1 text-static-white xl:text-body1 xl:font-semibold">
                  {movie.title}
                </h3>
                <p className="truncate text-caption1 text-neutral-15 xl:text-label2">
                  {[
                    movie.year,
                    movie.genre,
                    movie.runtime && `${movie.runtime}분`,
                  ]
                    .filter(Boolean)
                    .join(" · ")}
                </p>
                {movie.audienceTotal !== null && (
                  // 폭이 좁아도 두 줄로 꺾이지 않게 (넘치면 끝을 … 처리)
                  <p className="flex gap-2 whitespace-nowrap text-caption1 text-neutral-15 xl:text-label2">
                    <span className="shrink-0">누적 관객수</span>
                    <span className="truncate">
                      {formatAudience(movie.audienceTotal)}
                    </span>
                  </p>
                )}
              </div>
            </li>
          ))}
        </HorizontalScroll>
      ) : (
        <p className="text-body2 text-neutral-30">
          박스오피스 정보를 불러오지 못했어요.
        </p>
      )}
      <Link
        href={POPULAR_MOVIES_HREF}
        // cn으로 합쳐야 공통 투명 테두리가 outline 테두리를 안 덮음
        className={cn(
          buttonVariants({ variant: "outline" }),
          "md:w-80 md:self-center",
        )}
      >
        박스오피스 순위 더보기
      </Link>
    </section>
  );
};

export default PopularMovies;
