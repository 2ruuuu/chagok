import Image, { type StaticImageData } from "next/image";
import Age12Icon from "@/assets/icons/age-12.svg";
import Age15Icon from "@/assets/icons/age-15.svg";
import Age18Icon from "@/assets/icons/age-18.svg";
import AgeAllIcon from "@/assets/icons/age-all.svg";
import AgeRestrictedIcon from "@/assets/icons/age-restricted.svg";
import BackButton from "@/components/back-button/BackButton";
import { cn } from "@/lib/cn";
import { getUpcomingMovieDetails } from "@/lib/movies/home";
import type { AgeRating, UpcomingMovieDetail } from "@/lib/movies/types";
import MoviePosterImage from "../../_components/MoviePosterImage";

/** 개봉까지 이 날 수 이하면 빨간 D-day 배지 (D-Day 포함) */
const URGENT_DAYS = 7;

const WEEKDAYS = [
  "일요일",
  "월요일",
  "화요일",
  "수요일",
  "목요일",
  "금요일",
  "토요일",
];

type AgeIcon = { icon: StaticImageData; label: string };

/** 관람등급 아이콘 (영화비디오법 5단계, 청소년관람불가는 18) */
const AGE_ICONS: Record<AgeRating, AgeIcon> = {
  all: { icon: AgeAllIcon, label: "전체 관람가" },
  "12": { icon: Age12Icon, label: "12세 이상 관람가" },
  "15": { icon: Age15Icon, label: "15세 이상 관람가" },
  "18": { icon: Age18Icon, label: "청소년 관람불가" },
  restricted: { icon: AgeRestrictedIcon, label: "제한 상영가" },
};

type DayGroup = {
  /** YYYY-MM-DD */
  date: string;
  daysLeft: number;
  movies: UpcomingMovieDetail[];
};

type MonthGroup = {
  /** YYYY-MM */
  key: string;
  month: number;
  count: number;
  days: DayGroup[];
};

/** 개봉일 가까운 순인 목록 -> 달 -> 개봉일 묶음 */
const groupByMonthAndDay = (movies: UpcomingMovieDetail[]) => {
  const months: MonthGroup[] = [];
  for (const movie of movies) {
    const key = movie.releaseDate.slice(0, 7);
    let month = months.at(-1);
    if (month?.key !== key) {
      month = { key, month: Number(key.slice(5)), count: 0, days: [] };
      months.push(month);
    }
    let day = month.days.at(-1);
    if (day?.date !== movie.releaseDate) {
      day = { date: movie.releaseDate, daysLeft: movie.daysLeft, movies: [] };
      month.days.push(day);
    }
    day.movies.push(movie);
    month.count += 1;
  }
  return months;
};

/** 2026-12-09 -> "12월 9일 화요일" (날짜만 있는 값이라 UTC로 요일 계산) */
const formatReleaseDay = (date: string) => {
  const [, month, day] = date.split("-").map(Number);
  const weekday = WEEKDAYS[new Date(`${date}T00:00:00Z`).getUTCDay()];
  return `${month}월 ${day}일 ${weekday}`;
};

/**
 * 곧 개봉하는 영화 (홈 "곧 개봉해요 🎬" 전체 보기, 디자이너 시안 2026-12-06)
 * - 오늘~30일 안 한국 개봉작 전부 (TMDB), 달별 "N월 개봉 예정 N편" -> 개봉일별 묶음 + D-day (D-7 이내 빨강)
 * - 카드: 포스터 -> 관람등급 + 제목 -> 장르 · 러닝타임 -> 감독 · 출연 -> 줄거리 2줄. 없는 정보 줄은 숨김
 * - 시안의 알림 종 · "예매 중"은 뺌 (알림 기능 없음, 예매 여부는 공개 데이터 없음)
 * - 영화를 눌러도 동작 없음 (영화 상세 페이지 없음)
 * - 반응형: 모바일 2열 / 태블릿(md) 3열 / 데스크톱(xl) 4열, 폭 · 좌우 여백은 (main)/layout.tsx
 */
const UpcomingMoviesPage = async () => {
  const months = groupByMonthAndDay(await getUpcomingMovieDetails());

  return (
    <>
      {/* 홈 하위 화면이라 데스크톱에서도 뒤로가기 유지, 제목만 왼쪽 heading1 (인기 영화와 같은 규칙) */}
      <header className="relative flex h-14 items-center justify-center xl:h-auto xl:justify-start xl:gap-3 xl:pt-10">
        <BackButton className="absolute left-0 size-6 xl:static" />
        <h1 className="text-heading3 font-semibold text-static-white xl:text-heading1">
          곧 개봉하는 영화
        </h1>
      </header>

      {months.length > 0 ? (
        <div className="mt-5 flex flex-col gap-12 md:mt-6 xl:mt-8 xl:gap-16">
          {months.map((month) => (
            <section key={month.key} aria-labelledby={`month-${month.key}`}>
              <h2
                id={`month-${month.key}`}
                className="text-body1 font-bold text-static-white md:text-heading3 xl:text-heading2"
              >
                {month.month}월 개봉 예정 {month.count}편
              </h2>
              <div className="mt-5 flex flex-col gap-8 md:mt-6 md:gap-10">
                {month.days.map((day) => (
                  <ReleaseDay key={day.date} day={day} />
                ))}
              </div>
            </section>
          ))}
        </div>
      ) : (
        <p className="flex flex-1 items-center justify-center py-20 text-body2 text-neutral-40 md:text-body1">
          30일 안에 개봉하는 영화 정보가 없어요.
        </p>
      )}
    </>
  );
};

interface ReleaseDayProps {
  day: DayGroup;
}

/** 개봉일 하나: "12월 9일 화요일" + D-day 배지 + 영화 카드 */
const ReleaseDay = ({ day }: ReleaseDayProps) => {
  const titleId = `release-${day.date}`;
  return (
    <section aria-labelledby={titleId}>
      <h3
        id={titleId}
        className="flex items-center gap-2 text-label2 font-semibold text-static-white md:text-body1"
      >
        {formatReleaseDay(day.date)}
        <span
          className={cn(
            "rounded-xs px-1 py-0.5 text-caption2 font-semibold text-static-white md:px-1.5 md:text-caption1",
            day.daysLeft <= URGENT_DAYS ? "bg-primary-40" : "bg-neutral-70",
          )}
        >
          <span className="sr-only">개봉까지 </span>
          {day.daysLeft === 0 ? "D-Day" : `D-${day.daysLeft}`}
        </span>
      </h3>
      {/* 간격은 컬렉션 카드 그리드와 같음 (모바일 15.5 · md 20 · xl 24) */}
      <ul className="mt-3 grid grid-cols-2 gap-x-[0.96875rem] gap-y-6 md:mt-4 md:grid-cols-3 md:gap-x-5 md:gap-y-8 xl:grid-cols-4 xl:gap-x-6 xl:gap-y-10">
        {day.movies.map((movie) => (
          <MovieCard key={movie.id} movie={movie} />
        ))}
      </ul>
    </section>
  );
};

interface MovieCardProps {
  movie: UpcomingMovieDetail;
}

/** 포스터(5:7) + 관람등급 · 제목 + 장르 · 러닝타임 + 감독 · 출연 + 줄거리 2줄 (없는 줄은 숨김) */
const MovieCard = ({ movie }: MovieCardProps) => {
  const info = [movie.genre, movie.runtime && `${movie.runtime}분`]
    .filter(Boolean)
    .join(" · ");
  const people = [movie.director, movie.cast.join(", ")]
    .filter(Boolean)
    .join(" · ");
  const age = movie.ageRating ? AGE_ICONS[movie.ageRating] : null;

  return (
    <li className="min-w-0">
      {/* 아래 제목 글자가 영화 이름을 알려줘서 포스터는 꾸밈용 */}
      <MoviePosterImage
        poster={movie.poster}
        sizes="(min-width: 1440px) 285px, (min-width: 768px) 33vw, 50vw"
        className="aspect-5/7 w-full rounded-lg"
      />
      <div className="mt-3 flex flex-col gap-1">
        <p className="flex min-w-0 items-center gap-1.5">
          {age && (
            <Image
              src={age.icon}
              alt={age.label}
              className="size-4.5 shrink-0"
            />
          )}
          <span className="truncate text-body2 font-semibold text-static-white md:text-body1">
            {movie.title}
          </span>
        </p>
        {info && (
          <p className="truncate text-caption1 text-neutral-40 md:text-label2">
            {info}
          </p>
        )}
        {people && (
          <p className="truncate text-caption1 text-neutral-40 md:text-label2">
            {people}
          </p>
        )}
        {movie.overview && (
          <p className="mt-0.5 line-clamp-2 text-caption1 break-keep text-neutral-20 md:text-label2">
            {movie.overview}
          </p>
        )}
      </div>
    </li>
  );
};

export default UpcomingMoviesPage;
