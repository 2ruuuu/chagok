"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import HeartEmptyIcon from "@/assets/icons/heart-empty.svg";
import HeartRedIcon from "@/assets/icons/heart-red.svg";
import Toast from "@/components/toast/Toast";
import { toggleReviewLike } from "../actions";
import LoginDialog from "./LoginDialog";

const TOAST_MS = 2500;
const NETWORK_ERROR = "연결이 불안정해요. 잠시 후 다시 시도해 주세요.";

type LikeState = { liked: boolean; count: number };

/**
 * 이 탭에서 저장한 공감 (관람 리뷰 id -> 저장한 상태 + 서버가 저장한 시각).
 * 뒤로가기로 돌아오면 Next가 예전에 받은 화면을 그대로 다시 그려서, 그보다 나중에 저장한 공감이면 이 값을 씀
 */
const savedLikes = new Map<string, LikeState & { savedAt: number }>();

interface LikeButtonProps {
  reviewId: string;
  liked: boolean;
  count: number;
  /** 서버가 liked · count를 조회한 시각 (ms) */
  fetchedAt: number;
}

/**
 * 관람 리뷰 공감 (하트 + "공감 1,814"). 누르면 바로 바뀌고(낙관적), 저장에 실패하면 되돌리고 토스트.
 * 비로그인이면 되돌리고 로그인할지 물어봄 (LoginDialog)
 * useTransition을 안 쓰는 이유: 저장 응답이 늦으면 그동안 다른 화면으로 이동도 같이 멈춤
 */
const LikeButton = ({ reviewId, liked, count, fetchedAt }: LikeButtonProps) => {
  const [state, setState] = useState<LikeState>(() => {
    const saved = savedLikes.get(reviewId);
    return saved && saved.savedAt > fetchedAt
      ? { liked: saved.liked, count: saved.count }
      : { liked, count };
  });
  const [isPending, setIsPending] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [asksLogin, setAsksLogin] = useState(false);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), TOAST_MS);
    return () => clearTimeout(timer);
  }, [toast]);

  const handleClick = async () => {
    const before = state;
    const next = {
      liked: !before.liked,
      count: before.count + (before.liked ? -1 : 1),
    };
    const revert = (message: string | null) => {
      setState(before);
      setToast(message);
    };
    setState(next);
    setToast(null);
    setIsPending(true);
    try {
      const { error, savedAt, needsLogin } = await toggleReviewLike(
        reviewId,
        next.liked,
      );
      if (needsLogin) {
        revert(null);
        setAsksLogin(true);
      } else if (error) revert(error);
      else if (savedAt) savedLikes.set(reviewId, { ...next, savedAt });
    } catch {
      revert(NETWORK_ERROR);
    }
    setIsPending(false);
  };

  return (
    <>
      <button
        type="button"
        aria-pressed={state.liked}
        disabled={isPending}
        onClick={handleClick}
        // 하트 · 글자만큼만 눌리게 (-m-2 p-2: 자리는 그대로, 누르는 칸만 사방 8씩 넓힘)
        className="-m-2 flex cursor-pointer items-center gap-1 self-start rounded-xs p-2 text-label3 font-medium text-neutral-50 outline-none focus-visible:outline-2 focus-visible:outline-primary-40"
      >
        <Image
          src={state.liked ? HeartRedIcon : HeartEmptyIcon}
          alt=""
          aria-hidden
          className="size-4"
        />
        공감 {state.count.toLocaleString("ko-KR")}
      </button>
      {/* 하단 고정 버튼(MovieDetailCta) 위 */}
      <Toast
        message={toast}
        className="pointer-events-none fixed inset-x-0 bottom-28 z-50 flex justify-center px-5"
      />
      {asksLogin && <LoginDialog onClose={() => setAsksLogin(false)} />}
    </>
  );
};

export default LikeButton;
