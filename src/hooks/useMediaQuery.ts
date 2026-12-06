"use client";

import { useSyncExternalStore } from "react";

/** 데스크톱(xl). globals.css --breakpoint-xl(90rem)과 맞춤, 바꾸면 둘 다 */
export const XL_QUERY = "(min-width: 90rem)";

/**
 * 미디어 쿼리가 맞는지 (창 크기가 바뀌면 다시 그림).
 * 서버 렌더 · 첫 렌더는 false라서 모양 차이는 CSS(xl:)로 하고, 동작이 달라야 할 때만 씀
 * (예: 정렬을 모바일은 바텀시트, 데스크톱은 드롭다운으로)
 */
export const useMediaQuery = (query: string) =>
  useSyncExternalStore(
    (onChange) => {
      const media = window.matchMedia(query);
      media.addEventListener("change", onChange);
      return () => media.removeEventListener("change", onChange);
    },
    () => window.matchMedia(query).matches,
    () => false,
  );
