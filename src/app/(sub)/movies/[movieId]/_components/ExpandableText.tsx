"use client";

import { useEffect, useId, useRef, useState } from "react";
import { cn } from "@/lib/cn";

interface ExpandableTextProps {
  children: string;
  /** 글자 클래스 (크기 · 색) */
  className?: string;
}

/**
 * 3줄에서 자르고, 잘렸을 때만 [더보기] -> 펼치면 [접기] (줄거리 · 실관람평 본문).
 * 잘렸는지는 화면에서 재서 판단 (글자 수가 아니라 폭에 따라 달라서), 폭이 바뀌면 다시 잼
 */
const ExpandableText = ({ children, className }: ExpandableTextProps) => {
  const textRef = useRef<HTMLParagraphElement>(null);
  const textId = useId();
  const [expanded, setExpanded] = useState(false);
  const [clamped, setClamped] = useState(false);

  useEffect(() => {
    const text = textRef.current;
    if (!text || expanded) return;
    const measure = () => {
      // line-clamp가 걸린 상태에서 실제 내용이 더 길면 잘린 것
      setClamped(text.scrollHeight > text.clientHeight + 1);
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(text);
    return () => observer.disconnect();
  }, [expanded]);

  return (
    <div className="flex w-full min-w-0 flex-col items-start gap-2">
      <p
        ref={textRef}
        id={textId}
        className={cn(
          // 띄어쓰기 없는 긴 글(1111…)도 폭 안에서 줄바꿈 (wrap-anywhere: break-words와 달리 칸 폭 계산에도 반영)
          "w-full whitespace-pre-line wrap-anywhere",
          !expanded && "line-clamp-3",
          className,
        )}
      >
        {children}
      </p>
      {(clamped || expanded) && (
        <button
          type="button"
          aria-expanded={expanded}
          aria-controls={textId}
          onClick={() => setExpanded((value) => !value)}
          className="cursor-pointer rounded-xs text-label2 text-label-alternative outline-none focus-visible:outline-2 focus-visible:outline-primary-40"
        >
          {expanded ? "접기" : "더보기"}
        </button>
      )}
    </div>
  );
};

export default ExpandableText;
