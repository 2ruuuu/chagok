"use client";

import Image from "next/image";
import StarGrayIcon from "@/assets/icons/star-gray.svg";
import StarRedIcon from "@/assets/icons/star-red.svg";
import { MAX_RATING } from "@/constants/review";
import { cn } from "@/lib/cn";
import { handleRadioKeyDown } from "@/lib/radio-keys";

const STARS = Array.from({ length: MAX_RATING }, (_, index) => index + 1);

interface StarRatingProps {
  /** 고른 별점 (1~5), 아직 안 골랐으면 0 */
  value: number;
  onChange: (value: number) => void;
  /** 저장하는 중처럼 못 바꾸게 할 때 */
  disabled?: boolean;
  /** 안내 문구 요소의 id */
  describedBy?: string;
  /** 별 하나의 크기 (기본 40) */
  starClassName?: string;
  className?: string;
}

/** 별점 고르기: 1~5 정수, 누른 별까지 빨간 별, 키보드는 화살표로 (티켓 인증 · 관람 리뷰 수정) */
const StarRating = ({
  value,
  onChange,
  disabled,
  describedBy,
  starClassName,
  className,
}: StarRatingProps) => {
  return (
    <div
      role="radiogroup"
      aria-label="별점"
      aria-describedby={describedBy}
      onKeyDown={handleRadioKeyDown}
      className={cn("flex gap-1", className)}
    >
      {STARS.map((star) => (
        // biome-ignore lint/a11y/useSemanticElements: 별 모양 버튼이라 input radio 대신 role로 표현
        <button
          key={star}
          type="button"
          role="radio"
          aria-checked={star === value}
          aria-label={`${star}점`}
          tabIndex={star === (value || 1) ? 0 : -1}
          disabled={disabled}
          onClick={() => onChange(star)}
          className={cn(
            "flex size-10 cursor-pointer items-center justify-center outline-none focus-visible:outline-2 focus-visible:outline-primary-40 disabled:cursor-default",
            starClassName,
          )}
        >
          <Image
            src={star <= value ? StarRedIcon : StarGrayIcon}
            alt=""
            aria-hidden
            className="size-full"
          />
        </button>
      ))}
    </div>
  );
};

export default StarRating;
