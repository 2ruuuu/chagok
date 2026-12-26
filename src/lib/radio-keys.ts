import type { KeyboardEvent } from "react";

const STEPS: Record<string, number> = {
  ArrowRight: 1,
  ArrowDown: 1,
  ArrowLeft: -1,
  ArrowUp: -1,
};

/**
 * 버튼으로 만든 라디오 묶음(role="radiogroup")에서 화살표로 고르기 (끝에서 처음으로 돎).
 * 옮겨 간 항목을 바로 고름, 못 고르는(disabled) 항목은 건너뜀. 네이티브 라디오와 같은 동작
 * Tab은 묶음에서 한 번만 멈추게 항목의 tabIndex를 고른 것(없으면 첫 항목)만 0으로 두기
 */
export const handleRadioKeyDown = (event: KeyboardEvent<HTMLElement>) => {
  const step = STEPS[event.key];
  if (!step) return;

  const radios = Array.from(
    event.currentTarget.querySelectorAll<HTMLButtonElement>(
      '[role="radio"]:not(:disabled)',
    ),
  );
  const current = radios.indexOf(event.target as HTMLButtonElement);
  if (current === -1) return;

  event.preventDefault(); // 화살표로 화면이 스크롤되지 않게
  const next = radios.at((current + step) % radios.length);
  next?.focus();
  next?.click();
};
