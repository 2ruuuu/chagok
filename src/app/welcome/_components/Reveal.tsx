"use client";

import {
  type HTMLAttributes,
  type ReactNode,
  useEffect,
  useRef,
  useState,
} from "react";
import { cn } from "@/lib/cn";

interface RevealProps extends HTMLAttributes<HTMLElement> {
  /** 감싸는 태그. 목록이면 ul */
  as?: "div" | "ul";
  /** 얼마나 보이면 나타날지 (0~1) */
  threshold?: number;
  /** 화면 아래쪽을 얼마나 빼고 볼지 (예: "0px 0px -25% 0px" → 화면 아래 1/4에 들어올 때는 아직, 눈높이쯤 와야 나타남) */
  rootMargin?: string;
  className?: string;
  children: ReactNode;
}

/**
 * 화면에 들어오면 한 번 data-shown을 붙이는 상자. 안의 요소가 group-data-shown:으로 저마다 다르게 나타남
 * (섹션마다 등장 효과를 다르게 하려고 효과는 쓰는 쪽에서 정함). 숨기는 클래스는 motion-safe:로만 걸어서 동작 줄이기면 처음부터 보임.
 * 위로 올려도 다시 숨기지 않음 (가볍게 한 번만)
 */
const Reveal = ({
  as = "div",
  threshold = 0.3,
  rootMargin,
  className,
  children,
  ...props
}: RevealProps) => {
  const ref = useRef<HTMLElement>(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        setShown(true);
        observer.disconnect();
      },
      { threshold, rootMargin },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, [threshold, rootMargin]);

  const shared = {
    ...props,
    "data-shown": shown || undefined,
    className: cn("group", className),
  };

  return as === "ul" ? (
    <ul ref={ref as React.RefObject<HTMLUListElement | null>} {...shared}>
      {children}
    </ul>
  ) : (
    <div ref={ref as React.RefObject<HTMLDivElement | null>} {...shared}>
      {children}
    </div>
  );
};

export default Reveal;
