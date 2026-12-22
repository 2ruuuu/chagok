"use client";

import Image from "next/image";
import { useState, useTransition } from "react";
import HeartEmptyIcon from "@/assets/icons/heart-empty.svg";
import HeartRedIcon from "@/assets/icons/heart-red.svg";
import { toggleReviewLike } from "../actions";

interface LikeButtonProps {
  reviewId: string;
  liked: boolean;
  count: number;
}

/**
 * 관람 리뷰 공감 (하트 + "공감 1,814"). 누르면 바로 바뀌고(낙관적), 저장에 실패하면 되돌림.
 * 비로그인이면 서버 액션이 로그인 화면으로 보냄
 */
const LikeButton = ({ reviewId, liked, count }: LikeButtonProps) => {
  const [state, setState] = useState({ liked, count });
  const [isPending, startTransition] = useTransition();

  const handleClick = () => {
    const before = state;
    const next = {
      liked: !before.liked,
      count: before.count + (before.liked ? -1 : 1),
    };
    setState(next);
    startTransition(async () => {
      const { error } = await toggleReviewLike(reviewId, next.liked);
      if (error) setState(before);
    });
  };

  return (
    <button
      type="button"
      aria-pressed={state.liked}
      disabled={isPending}
      onClick={handleClick}
      className="flex cursor-pointer items-center gap-1 rounded-xs text-label3 font-medium text-neutral-50 outline-none focus-visible:outline-2 focus-visible:outline-primary-40"
    >
      <Image
        src={state.liked ? HeartRedIcon : HeartEmptyIcon}
        alt=""
        aria-hidden
        className="size-4"
      />
      공감 {state.count.toLocaleString("ko-KR")}
    </button>
  );
};

export default LikeButton;
