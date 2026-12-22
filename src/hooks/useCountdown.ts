"use client";

import { useEffect, useState } from "react";

/**
 * 마운트 시점부터 `seconds`초 카운트다운. 남은 초를 돌려줌.
 * 1초씩 빼지 않고 종료 시각과의 차이로 계산하므로, 탭이 백그라운드에 있어
 * interval이 늦게 돌아도 시간이 어긋나지 않음.
 * `restart()`로 처음부터 다시 셈 (인증번호 재전송 등).
 * `getStartedAt`을 넘기면 그 시각(ms)부터 셈 (새로고침해도 이어지게). 없으면(null) 지금부터.
 */
export const useCountdown = (
  seconds: number,
  getStartedAt?: () => number | null,
) => {
  // remaining은 항상 seconds로 시작 -> 서버 렌더와 첫 화면이 같고, 실제 남은 시간은 바로 뒤 tick에서 맞춤
  const [endAt, setEndAt] = useState(
    () => (getStartedAt?.() ?? Date.now()) + seconds * 1000,
  );
  const [remaining, setRemaining] = useState(seconds);

  useEffect(() => {
    const tick = () => {
      const next = Math.max(0, Math.ceil((endAt - Date.now()) / 1000));
      setRemaining(next);
      if (next === 0) {
        clearInterval(timer);
      }
    };
    const timer = setInterval(tick, 250);
    tick();
    return () => clearInterval(timer);
  }, [endAt]);

  const restart = () => {
    setRemaining(seconds);
    setEndAt(Date.now() + seconds * 1000);
  };

  return { remaining, isExpired: remaining === 0, restart };
};

/** 초 → "04:59" */
export const formatMinutesSeconds = (totalSeconds: number) => {
  const pad = (value: number) => String(value).padStart(2, "0");
  return `${pad(Math.floor(totalSeconds / 60))}:${pad(totalSeconds % 60)}`;
};
