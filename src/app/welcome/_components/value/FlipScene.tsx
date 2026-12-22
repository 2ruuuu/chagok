"use client";

import { useEffect, useRef, useState } from "react";
import TicketCard, { type Ticket } from "@/components/ticket-card/TicketCard";
import {
  easeOut,
  lerp,
  usePinProgress,
  VALUE_PIN_QUERY,
  within,
} from "./usePinProgress";

/** 카드가 나타나는 구간 · 뒷면으로 넘어가는 때 (스크롤 비율) */
const APPEAR = { start: 0, length: 0.22 };
const FLIP_AT = 0.5;
/** 붙지 않는 화면: 카드가 이만큼 보이면 한 번 뒤집음 */
const AUTO_FLIP_RATIO = 0.6;
const AUTO_FLIP_DELAY_MS = 500;

interface FlipSceneProps {
  ticket: Ticket;
}

/**
 * 두 번째 가치(감상 기록): 서비스 카드(TicketCard) 한 장이 앞면(포스터)으로 나타났다가 뒷면(관람 정보 + 소감)으로 돌아감.
 * - 붙는 화면: 스크롤로 나타나고, 가운데쯤 지나면 뒤집힘 (위로 올리면 다시 앞면). 왼쪽 카드 · 오른쪽 글자 (관람 기록 섹션과 반대)
 * - 모바일 · 낮은 화면 · 동작 줄이기: 화면에 들어오면 한 번 뒤집힘 (동작 줄이기는 TicketCard가 회전 대신 페이드)
 * - 언제든 카드를 눌러 앞뒷면을 바꿀 수 있음 (카드 상세와 같은 버튼)
 */
const FlipScene = ({ ticket }: FlipSceneProps) => {
  const trackRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const [flipped, setFlipped] = useState(false);
  // 스크롤이 마지막으로 정한 면. 눌러서 바꾼 뒤에도 기준선을 다시 넘을 때만 스크롤이 면을 정함
  const scrollFaceRef = useRef(false);

  const place = (progress: number | null) => {
    const card = cardRef.current;
    if (!card) return;
    if (progress === null) {
      card.style.removeProperty("opacity");
      card.style.removeProperty("transform");
      return;
    }
    const appeared = easeOut(within(progress, APPEAR.start, APPEAR.length));
    card.style.opacity = `${appeared}`;
    card.style.transform = `translate3d(0, ${lerp(48, 0, appeared)}px, 0) scale(${lerp(0.92, 1, appeared)})`;
    const back = progress >= FLIP_AT;
    if (back !== scrollFaceRef.current) {
      scrollFaceRef.current = back;
      setFlipped(back);
    }
  };

  usePinProgress(trackRef, place);

  // 붙지 않는 화면: 카드가 충분히 보이면 한 번만 뒤집음
  useEffect(() => {
    const card = cardRef.current;
    if (!card || window.matchMedia(VALUE_PIN_QUERY).matches) return;
    let timer = 0;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        observer.disconnect();
        timer = window.setTimeout(() => setFlipped(true), AUTO_FLIP_DELAY_MS);
      },
      { threshold: AUTO_FLIP_RATIO },
    );
    observer.observe(card);
    return () => {
      observer.disconnect();
      window.clearTimeout(timer);
    };
  }, []);

  return (
    <div
      ref={trackRef}
      className="relative [@media(min-width:48rem)_and_(min-height:40rem)_and_(prefers-reduced-motion:no-preference)]:h-[160svh]"
    >
      <div className="relative grid gap-10 md:grid-cols-[auto_1fr] md:items-center md:gap-10 xl:grid-cols-2 xl:gap-x-16 [@media(min-width:48rem)_and_(min-height:40rem)_and_(prefers-reduced-motion:no-preference)]:sticky [@media(min-width:48rem)_and_(min-height:40rem)_and_(prefers-reduced-motion:no-preference)]:top-16 [@media(min-width:48rem)_and_(min-height:40rem)_and_(prefers-reduced-motion:no-preference)]:h-[calc(100svh-4rem)] xl:[@media(min-width:48rem)_and_(min-height:40rem)_and_(prefers-reduced-motion:no-preference)]:top-18 xl:[@media(min-width:48rem)_and_(min-height:40rem)_and_(prefers-reduced-motion:no-preference)]:h-[calc(100svh-4.5rem)]">
        <div className="order-1 flex flex-col items-center text-center md:order-2 md:items-start md:text-left">
          <h3 className="text-heading1 break-keep text-label-strong md:text-display2 xl:text-display1">
            카드 한 장에 담는
            <br />
            그날의 감상과 기억
          </h3>
          <p className="mt-3 text-body2 break-keep text-neutral-30 md:mt-4 md:text-body1">
            영화를 보고 느낀 감정을 카드 뒷면에 남겨보세요.
            <br />
            시간이 지나도 그날의 기억을 다시 꺼내 볼 수 있어요.
          </p>
          <p aria-hidden className="mt-6 text-body2 text-neutral-60">
            {flipped ? "다시 누르면 앞면으로" : "카드를 누르면 뒷면으로"}
          </p>
        </div>

        {/* 낮은 화면은 카드(360 × 504)가 프레임보다 커지지 않게 줄임 */}
        <div className="order-2 flex justify-center md:order-1 [@media(min-width:48rem)_and_(max-height:46rem)]:scale-85">
          <div
            ref={cardRef}
            className="[@media(min-width:48rem)_and_(min-height:40rem)_and_(prefers-reduced-motion:no-preference)]:opacity-0 [@media(min-width:48rem)_and_(min-height:40rem)_and_(prefers-reduced-motion:no-preference)]:will-change-transform"
          >
            <TicketCard
              ticket={ticket}
              flipped={flipped}
              onFlippedChange={setFlipped}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default FlipScene;
