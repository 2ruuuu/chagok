"use client";

import { unstable_rethrow, useRouter } from "next/navigation";
import { useEffect, useRef, useState, useTransition } from "react";
import { getActionErrorMessage } from "@/lib/action-error";
import { leaveEditToast } from "@/lib/cards/edit-toast";

const TOAST_DURATION_MS = 2000;

/** 들어온 화면(카드 상세 · 나의 기록)으로. 링크로 바로 들어와 이전 화면이 없으면 카드 상세로 replace */
const goBack = (router: ReturnType<typeof useRouter>, cardId: string) => {
  if (window.history.length > 1) {
    router.back();
  } else {
    router.replace(`/collection/${cardId}`);
  }
};

/**
 * 관람 리뷰 · 나의 감상 수정 공통: 저장하면 들어온 화면(카드 상세 · 나의 기록)으로 돌아가고 안내(savedMessage)는 거기서 보여줌.
 * 실패하면 쓴 내용을 둔 채 이 화면에 토스트
 */
export const useSaveEdit = (cardId: string, savedMessage: string) => {
  const router = useRouter();
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const [isPending, startTransition] = useTransition();
  const [saved, setSaved] = useState(false);
  // 저장 중에 브라우저 뒤로가기 · 스와이프로 나갔는지 (나갔으면 돌아갈 화면 안내를 안 남김)
  const isMounted = useRef(false);
  useEffect(() => {
    isMounted.current = true;
    return () => {
      isMounted.current = false;
    };
  }, []);

  // 저장 응답(revalidatePath)이 화면에 반영된 뒤에 돌아가기.
  // 응답을 받자마자 back하면 Next가 수정 화면 주소를 방문 기록에 다시 넣어서, 카드 상세 X를 눌러도 같은 카드가 또 나옴
  useEffect(() => {
    if (saved) goBack(router, cardId);
  }, [saved, router, cardId]);

  const showToast = (message: string) => {
    clearTimeout(toastTimer.current);
    setToastMessage(message);
    toastTimer.current = setTimeout(
      () => setToastMessage(null),
      TOAST_DURATION_MS,
    );
  };

  const save = (request: () => Promise<{ error: string | null }>) => {
    startTransition(async () => {
      try {
        const { error } = await request();
        if (error) {
          showToast(error);
          return;
        }
        if (!isMounted.current) return;
        leaveEditToast(cardId, savedMessage);
        // await 뒤라 다시 감싸야 저장 응답과 같은 화면 반영으로 묶임
        startTransition(() => setSaved(true));
      } catch (error) {
        unstable_rethrow(error); // 로그인이 풀렸으면 redirect가 에러로 옴
        showToast(getActionErrorMessage(error));
      }
    });
  };

  return {
    toastMessage,
    leave: () => goBack(router, cardId),
    save,
    isSaving: isPending || saved,
  };
};
