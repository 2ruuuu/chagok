"use client";

import { useEffect } from "react";

// CloseWatcher는 TypeScript DOM 타입에 아직 없음
type CloseWatcherLike = { onclose: (() => void) | null; destroy: () => void };
type CloseWatcherWindow = Window & {
  CloseWatcher?: new () => CloseWatcherLike;
};

/**
 * 창이 열려 있는 동안 "닫아 달라"는 조작을 받음: ESC, 안드로이드 뒤로가기.
 * CloseWatcher가 있는 브라우저(크롬 계열)는 뒤로가기가 이전 화면으로 가지 않고 맨 위 창만 닫음.
 * 없는 브라우저(사파리 등)는 ESC만 (아이폰은 뒤로가기 버튼이 없음)
 */
export const useCloseRequest = (active: boolean, onClose: () => void) => {
  useEffect(() => {
    if (!active) return;

    const { CloseWatcher } = window as CloseWatcherWindow;
    if (CloseWatcher) {
      const watcher = new CloseWatcher();
      watcher.onclose = onClose;
      return () => watcher.destroy();
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [active, onClose]);
};
