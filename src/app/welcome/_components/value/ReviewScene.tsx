"use client";

import Image, { type StaticImageData } from "next/image";
import { useRef } from "react";
import ReviewCard from "@/app/(sub)/movies/[movieId]/_components/ReviewCard";
import BadgeCheckGreen from "@/assets/icons/badge-check-green.svg";
import MoviePosterImage from "@/components/movie-poster-image/MoviePosterImage";
import { cn } from "@/lib/cn";
import type { MovieReview } from "@/lib/movies/types";
import { easeOut, lerp, usePinProgress, within } from "./usePinProgress";

export type ReviewSceneMovie = {
  title: string;
  poster: StaticImageData | string | null;
  /** "2024 · 미국 · SF · 166분" (영화 상세와 같은 모양) */
  info: string;
  /** 관람등급 아이콘 · "12세 이상 관람가 · 2024.02.28 개봉" */
  age: { icon: StaticImageData; label: string } | null;
};

/** 영화가 나타나는 구간, 리뷰가 하나씩 나타나는 때 (스크롤 비율) */
const MOVIE = { start: 0, length: 0.16 };
const REVIEW_AT = (index: number) => 0.18 + index * 0.14;
const REVIEW_LENGTH = 0.12;

interface ReviewSceneProps {
  movie: ReviewSceneMovie;
  reviews: MovieReview[];
}

/**
 * 세 번째 가치(실관람 리뷰): 영화 한 편(영화 상세 윗부분과 같은 포스터 · 제목 · 정보)을 가운데 두고,
 * 그 영화를 본 사람들의 실관람평(영화 상세의 ReviewCard 그대로)이 하나씩 나타남.
 * - 데스크톱(xl): 가운데 영화 + 양옆에 리뷰가 번갈아 / 태블릿: 왼쪽 영화 + 오른쪽 리뷰 / 모바일: 위아래
 * - 붙는 화면: 스크롤만큼 영화 → 리뷰 1 · 2 · 3 · 4. 그 밖은 화면에 들어올 때 떠오르기만
 * - 리뷰 카드는 예시라 누르거나 포커스되지 않음(inert) · 화면 읽기에서 숨김. 공감 버튼도 동작 안 함
 */
const ReviewScene = ({ movie, reviews }: ReviewSceneProps) => {
  const trackRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);

  const place = (progress: number | null) => {
    const stage = stageRef.current;
    if (!stage) return;
    const movieBlock = stage.querySelector<HTMLElement>("[data-review-movie]");
    const items = stage.querySelectorAll<HTMLElement>("[data-review-index]");
    const targets = [movieBlock, ...items];
    if (progress === null) {
      for (const target of targets) {
        target?.style.removeProperty("opacity");
        target?.style.removeProperty("transform");
      }
      return;
    }
    if (movieBlock) {
      const shown = easeOut(within(progress, MOVIE.start, MOVIE.length));
      movieBlock.style.opacity = `${shown}`;
      movieBlock.style.transform = `translate3d(0, ${lerp(32, 0, shown)}px, 0)`;
    }
    for (const item of items) {
      const index = Number(item.dataset.reviewIndex);
      const shown = easeOut(within(progress, REVIEW_AT(index), REVIEW_LENGTH));
      item.style.opacity = `${shown}`;
      item.style.transform = `translate3d(0, ${lerp(32, 0, shown)}px, 0)`;
    }
  };

  usePinProgress(trackRef, place);

  // 데스크톱은 왼쪽(0 · 2) · 오른쪽(1 · 3)으로 번갈아, 태블릿 · 모바일은 한 줄로 0 · 1 · 2 · 3 (목록을 따로 둠)
  const left = reviews.filter((_, index) => index % 2 === 0);
  const right = reviews.filter((_, index) => index % 2 === 1);
  const reviewItem = (review: MovieReview) => {
    const index = reviews.indexOf(review);
    return (
      <li
        key={review.id}
        data-review-index={index}
        className={cn(
          "landing-reveal [@media(min-width:48rem)_and_(min-height:40rem)_and_(prefers-reduced-motion:no-preference)]:animate-none [@media(min-width:48rem)_and_(min-height:40rem)_and_(prefers-reduced-motion:no-preference)]:opacity-0",
          // 낮은 태블릿 화면은 리뷰 4개가 한 칸에 다 안 들어가서 마지막은 숨김
          index === reviews.length - 1 &&
            "max-xl:[@media(min-width:48rem)_and_(max-height:50rem)]:hidden",
        )}
      >
        <ReviewCard review={review} />
      </li>
    );
  };

  return (
    <div
      ref={trackRef}
      className="relative [@media(min-width:48rem)_and_(min-height:40rem)_and_(prefers-reduced-motion:no-preference)]:h-[200svh]"
    >
      <div className="relative flex flex-col [@media(min-width:48rem)_and_(min-height:40rem)_and_(prefers-reduced-motion:no-preference)]:sticky [@media(min-width:48rem)_and_(min-height:40rem)_and_(prefers-reduced-motion:no-preference)]:top-16 [@media(min-width:48rem)_and_(min-height:40rem)_and_(prefers-reduced-motion:no-preference)]:h-[calc(100svh-4rem)] [@media(min-width:48rem)_and_(min-height:40rem)_and_(prefers-reduced-motion:no-preference)]:justify-center [@media(min-width:48rem)_and_(min-height:40rem)_and_(prefers-reduced-motion:no-preference)]:py-8 xl:[@media(min-width:48rem)_and_(min-height:40rem)_and_(prefers-reduced-motion:no-preference)]:top-18 xl:[@media(min-width:48rem)_and_(min-height:40rem)_and_(prefers-reduced-motion:no-preference)]:h-[calc(100svh-4.5rem)]">
        <div className="flex flex-col items-center text-center">
          <h3 className="text-heading1 break-keep text-label-strong md:text-display2 xl:text-display1">
            같은 영화를 본 사람들의
            <br />
            서로 다른 이야기
          </h3>
          <p className="mt-3 text-body2 break-keep text-neutral-30 md:mt-4 md:text-body1">
            실제 관람을 인증한 사람들의 감상을 만나보세요.
            <br />
            같은 영화도 새로운 시선으로 기억할 수 있어요.
          </p>
          <p className="mt-4 flex items-center gap-1 text-label2 font-semibold text-status-positive">
            <Image
              src={BadgeCheckGreen}
              alt=""
              aria-hidden
              className="size-4"
            />
            실관람평은 티켓을 인증한 사람만 남길 수 있어요
          </p>
        </div>

        <div
          ref={stageRef}
          inert
          aria-hidden
          className="mt-10 grid gap-6 md:mt-8 md:grid-cols-[auto_minmax(0,34rem)] md:items-start md:justify-center md:gap-10 xl:grid-cols-[1fr_auto_1fr] xl:items-center xl:gap-8"
        >
          {/* 영화 상세 윗부분과 같은 모양: 포스터 · 제목 · 정보 · 관람등급 */}
          <div
            data-review-movie
            className="landing-reveal flex flex-col items-center gap-4 text-center xl:col-start-2 xl:row-span-1 xl:row-start-1 [@media(min-width:48rem)_and_(min-height:40rem)_and_(prefers-reduced-motion:no-preference)]:animate-none [@media(min-width:48rem)_and_(min-height:40rem)_and_(prefers-reduced-motion:no-preference)]:opacity-0"
          >
            <MoviePosterImage
              poster={movie.poster}
              sizes="(min-width: 1440px) 220px, (min-width: 768px) 200px, 168px"
              className="aspect-5/7 w-42 rounded-lg md:w-50 xl:w-55 [@media(min-width:48rem)_and_(max-height:50rem)]:w-40"
            />
            <div className="flex flex-col items-center gap-1">
              <p className="text-heading3 font-semibold text-label-normal md:text-heading2">
                {movie.title}
              </p>
              {movie.info && (
                <p className="text-body2 text-label-neutral md:text-body1">
                  {movie.info}
                </p>
              )}
              {movie.age && (
                <p className="flex items-center gap-1.5 text-body2 text-label-neutral md:text-body1">
                  <Image
                    src={movie.age.icon}
                    alt=""
                    aria-hidden
                    className="size-4.5 shrink-0"
                  />
                  {movie.age.label}
                </p>
              )}
            </div>
          </div>

          <ul className="flex flex-col gap-3 md:col-start-2 xl:hidden">
            {reviews.map(reviewItem)}
          </ul>
          <ul className="hidden flex-col gap-3 xl:col-start-1 xl:row-start-1 xl:flex xl:w-full xl:max-w-90 xl:justify-self-end">
            {left.map(reviewItem)}
          </ul>
          <ul className="hidden flex-col gap-3 xl:col-start-3 xl:row-start-1 xl:flex xl:w-full xl:max-w-90 xl:justify-self-start">
            {right.map(reviewItem)}
          </ul>
        </div>
      </div>
    </div>
  );
};

export default ReviewScene;
