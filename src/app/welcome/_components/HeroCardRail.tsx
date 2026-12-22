"use client";

import { useEffect, useRef } from "react";
import MiniCard from "@/components/mini-card/MiniCard";
import { cn } from "@/lib/cn";
import type { HeroCard } from "./Hero";
import { useSetHeroCenter } from "./HeroCardSync";

/** 카드 목록을 몇 벌 이어 붙일지. 가운데 벌을 기준으로 보여주고, 양옆 벌이 화면 끝을 채움 */
const COPIES = 3;
/** 이만큼(px) 넘게 끌면 드래그로 보고, 손을 뗀 뒤 클릭을 막음 */
const DRAG_THRESHOLD = 6;
/** 가운데에서 몇 칸까지 작아지고 어두워지는지 (그 밖은 같은 깊이) */
const MAX_DEPTH = 3;

/** 자동으로 흐르는 속도 (px/초, 왼쪽으로) */
const AUTO_SPEED = 28;
/** 첫 진입: 이 시간 동안 빠르게 지나가다 자동 속도까지 감속 (초) */
const INTRO_DURATION = 2.6;
/** 첫 진입 감속 정도 (클수록 앞에서 빨리 줄어듦) */
const INTRO_DECAY = 2.2;
/** 첫 진입 동안 지나가는 거리 (카드 목록 한 벌의 몇 배) */
const INTRO_DISTANCE = 1.4;
/** 조작이 끝나고 이만큼(ms) 입력이 없으면 자동 흐름 재개 */
const RESUME_DELAY = 3000;
/** 재개할 때 자동 속도까지 올라가는 정도 (클수록 빨리) */
const RESUME_EASE = 1.5;
/** 트랙패드 가로 스크롤이 멈췄다고 보는 시간 (ms) */
const WHEEL_IDLE = 140;
/** 놓은 뒤 가까운 카드로 가는 스프링 (임계 감쇠라 넘치지 않음) */
const SPRING_STIFFNESS = 60;
/** 놓을 때 속도로 얼마나 더 갈지 (초) → 그 근처 카드에 멈춤 */
const FLING_TIME = 0.28;

type Mode = "intro" | "auto" | "drag" | "wheel" | "settle" | "idle";

interface HeroCardRailProps {
  cards: HeroCard[];
}

/**
 * 첫 화면 카드 줄: 폰 앞을 가로지르며 끝없이 이어지는 캐러셀.
 * - 카드 목록을 3벌 붙여 두고, 위치를 한 벌 폭으로 나눈 나머지로 그림 → 마지막 다음에 첫 카드가 그대로 이어지고 순간 이동이 안 보임
 * - 위치 · 속도는 effect 안 변수에 두고 requestAnimationFrame에서 transform · CSS 변수만 바꿈 (React 리렌더 없음, 인라인 style 예외)
 * - 처음: 오른쪽에서 빠르게 지나가다 2~3초에 걸쳐 감속 → 그 속도 그대로 천천히 왼쪽으로 흐름
 * - 마우스 드래그 · 손가락 스와이프(가로만 가로채고 세로는 페이지 스크롤) · 트랙패드 가로 스크롤 → 자동 흐름 멈춤,
 *   놓으면 던진 속도를 살려 가까운 카드에 멈추고, 3초 동안 입력이 없으면 서서히 다시 흐름
 * - 동작 줄이기 설정: 첫 진입 · 자동 흐름 없음, 손으로 넘기기만
 * - 화면 밖으로 나가면 애니메이션을 멈춤
 * - 폰 속 홈 캐러셀 자리(data-hero-card-slot)를 재서, 가운데에 온 카드의 크기 · 중심을 그 자리와 똑같이 맞춤
 *   (카드 폭 = 자리 폭, 줄의 세로 위치 · 가운데 x = 자리 중심). 폰 크기가 바뀌면(반응형) 다시 잼
 * - 가운데 카드가 바뀌면 폰 속 영화 정보에 알림 (useSetHeroCenter)
 */
const HeroCardRail = ({ cards }: HeroCardRailProps) => {
  const viewportRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLUListElement>(null);
  const itemRefs = useRef<HTMLLIElement[]>([]);
  const movedRef = useRef(false);
  const setCenter = useSetHeroCenter();

  const count = cards.length;
  const copies = Array.from({ length: COPIES }, (_, copy) => copy);

  useEffect(() => {
    const viewport = viewportRef.current;
    const track = trackRef.current;
    const items = itemRefs.current.slice(0, count * COPIES);
    if (!viewport || !track || items.length < 2) return;

    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    // 위치(pos): 가운데 벌 첫 카드가 화면 가운데일 때 0, 왼쪽으로 흐를수록 커짐 (px)
    let pos = 0;
    let velocity = 0;
    let target = 0;
    let mode: Mode = reduceMotion ? "idle" : "intro";
    let introStart = 0;
    let introFrom = 0;
    let introSpeed = 0;
    let idleSince = 0;
    let wheelTimer = 0;
    const lastDepth = new Array<number>(items.length).fill(Number.NaN);

    // 폰 속 카드 자리 (없으면 화면 가운데 기준, 크기는 CSS 기본값)
    const stage = viewport.closest<HTMLElement>("[data-hero-stage]");
    const slot = stage?.querySelector<HTMLElement>("[data-hero-card-slot]");
    const holder = viewport.parentElement;

    // 자리 재기 (화면 폭이 바뀌면 다시). 크기 · 기울기는 offsetLeft에 영향 없음
    let step = 0;
    let setWidth = 0;
    let firstCenter = 0;
    let focusX = viewport.clientWidth / 2;
    const measure = () => {
      const previousStep = step;
      if (slot && stage && holder) {
        // 폰 속 자리는 scale로 줄어 있어서 화면에 보이는 크기(getBoundingClientRect)로 잼
        const slotRect = slot.getBoundingClientRect();
        const stageRect = stage.getBoundingClientRect();
        track.style.setProperty("--rail-w", `${slotRect.width}px`);
        // 카드 줄 세로: 카드 가운데 = 자리 가운데 (줄 위 여백 + 카드 높이 절반만큼 올림)
        const padTop = Number.parseFloat(getComputedStyle(viewport).paddingTop);
        const slotCenterY = slotRect.top + slotRect.height / 2 - stageRect.top;
        holder.style.top = `${slotCenterY - padTop - items[0].offsetHeight / 2}px`;
        focusX =
          slotRect.left +
          slotRect.width / 2 -
          viewport.getBoundingClientRect().left;
      } else {
        focusX = viewport.clientWidth / 2;
      }
      step = items[1].offsetLeft - items[0].offsetLeft;
      setWidth = step * count;
      firstCenter = items[0].offsetLeft + items[0].offsetWidth / 2;
      if (previousStep) {
        // 폭이 바뀌어도 보던 카드 그대로
        pos = (pos / previousStep) * step;
        target = (target / previousStep) * step;
      }
    };
    measure();

    // 처음 가운데에 올 카드: 목록 가운데 (1위)
    const restPos = Math.floor(count / 2) * step;
    pos = restPos;
    target = restPos;
    if (mode === "intro") {
      // 감속 곡선 v(t) = 자동속도 + (시작속도 - 자동속도) · e^(-kt).
      // 끝나는 순간 정확히 restPos에, 자동 속도와 같은 빠르기로 도착하도록 시작 속도를 정함
      const distance = setWidth * INTRO_DISTANCE;
      const decay = 1 - Math.exp(-INTRO_DECAY * INTRO_DURATION);
      introSpeed =
        AUTO_SPEED +
        ((distance - AUTO_SPEED * INTRO_DURATION) * INTRO_DECAY) / decay;
      introFrom = restPos - distance;
      pos = introFrom;
    }

    let centerIndex = -1;

    /** 위치를 화면에 반영: 줄 이동 + 카드마다 깊이 */
    const render = () => {
      // 한 벌 폭으로 나눈 나머지 → 늘 가운데 벌 근처만 보임 (양옆 벌은 같은 모양)
      const wrapped = ((pos % setWidth) + setWidth) % setWidth;
      const focus = setWidth + wrapped + firstCenter;
      const x = focusX - focus;
      track.style.transform = `translate3d(${x}px, 0, 0)`;

      // 폰 가운데에 가장 가까운 카드가 바뀌면 알림 (바뀔 때만 → 폰 속 영화 정보만 다시 그림)
      const nearest = Math.round(wrapped / step) % count;
      if (nearest !== centerIndex) {
        centerIndex = nearest;
        setCenter?.(nearest);
      }

      items.forEach((item, index) => {
        const offset = (firstCenter + index * step - focus) / step;
        const clamped = Math.max(-MAX_DEPTH, Math.min(MAX_DEPTH, offset));
        // 멀리 있는 카드는 값이 같으니 건너뜀
        if (clamped === lastDepth[index]) return;
        lastDepth[index] = clamped;
        const depth = Math.abs(clamped);
        // 왼쪽 카드는 오른쪽(가운데)을 보게, 오른쪽 카드는 왼쪽을 보게
        const tilt =
          Math.sign(clamped) *
          -Math.min(depth * 4 + Math.min(depth, 1) * 8, 20);
        item.style.setProperty("--rail-scale", String(1 - depth * 0.08));
        item.style.setProperty(
          "--rail-bright",
          String(Math.max(1 - depth * 0.19, 0.45)),
        );
        item.style.setProperty("--rail-tilt", `${tilt}deg`);
        item.style.setProperty("--rail-z", String(40 - Math.round(depth * 10)));
      });
    };

    /** 놓은 자리 + 던진 속도로 갈 곳 근처의 카드로 */
    const settleTo = (fromVelocity: number) => {
      const projected = pos + fromVelocity * FLING_TIME;
      target = Math.round(projected / step) * step;
      velocity = fromVelocity;
      mode = "settle";
    };

    let frame = 0;
    let last = 0;
    let running = false;

    const tick = (now: number) => {
      const dt = last ? Math.min((now - last) / 1000, 1 / 20) : 0;
      last = now;

      if (mode === "intro") {
        if (!introStart) introStart = now;
        const t = (now - introStart) / 1000;
        if (t >= INTRO_DURATION) {
          pos = restPos;
          velocity = AUTO_SPEED;
          mode = "auto";
        } else {
          pos =
            introFrom +
            AUTO_SPEED * t +
            ((introSpeed - AUTO_SPEED) * (1 - Math.exp(-INTRO_DECAY * t))) /
              INTRO_DECAY;
        }
        // 처음 0.4초는 서서히 나타남
        viewport.style.opacity = String(Math.min(t / 0.4, 1));
      } else if (mode === "auto") {
        // 멈췄다 재개할 때도 속도를 서서히 올림
        velocity += (AUTO_SPEED - velocity) * (1 - Math.exp(-RESUME_EASE * dt));
        pos += velocity * dt;
      } else if (mode === "settle") {
        if (reduceMotion) {
          pos = target;
          velocity = 0;
        } else {
          // 임계 감쇠 스프링: 던진 속도를 이어받아 목표 카드에 넘치지 않고 멈춤
          const damping = 2 * Math.sqrt(SPRING_STIFFNESS);
          velocity +=
            (SPRING_STIFFNESS * (target - pos) - damping * velocity) * dt;
          pos += velocity * dt;
        }
        if (Math.abs(target - pos) < 0.3 && Math.abs(velocity) < 5) {
          pos = target;
          velocity = 0;
          mode = "idle";
          idleSince = now;
        }
      } else if (mode === "idle") {
        if (!reduceMotion && now - idleSince >= RESUME_DELAY) {
          velocity = 0;
          mode = "auto";
        }
      }

      // 숫자가 끝없이 커지지 않게, 목표가 없을 때만 한 벌 폭 단위로 되돌림 (보이는 모습은 같음)
      if (
        (mode === "auto" || mode === "idle") &&
        Math.abs(pos) > setWidth * 4
      ) {
        const shift = Math.floor(pos / setWidth) * setWidth;
        pos -= shift;
        target -= shift;
      }

      render();
      frame = requestAnimationFrame(tick);
    };

    const start = () => {
      if (running) return;
      running = true;
      last = 0;
      frame = requestAnimationFrame(tick);
    };
    const stop = () => {
      running = false;
      cancelAnimationFrame(frame);
    };

    render();
    // 첫 진입이면 투명에서 시작 (tick이 서서히 올림), 아니면 바로 보임
    viewport.style.opacity = reduceMotion ? "1" : "0";
    viewport.dataset.ready = "";

    // ── 드래그 · 스와이프 ──
    let pointerId: number | null = null;
    let startX = 0;
    let startPos = 0;
    let samples: { t: number; pos: number }[] = [];

    const onPointerDown = (event: PointerEvent) => {
      if (event.pointerType === "mouse" && event.button !== 0) return;
      pointerId = event.pointerId;
      startX = event.clientX;
      startPos = pos;
      movedRef.current = false;
      samples = [{ t: event.timeStamp, pos }];
    };

    const onPointerMove = (event: PointerEvent) => {
      if (event.pointerId !== pointerId) return;
      const dx = event.clientX - startX;
      if (!movedRef.current) {
        if (Math.abs(dx) < DRAG_THRESHOLD) return;
        movedRef.current = true;
        mode = "drag";
        velocity = 0;
        // 끌기 시작한 자리에서 이어서 (첫 진입 · 자동 흐름 도중이어도 튀지 않게)
        startPos = pos + dx;
        viewport.dataset.dragging = "";
        viewport.setPointerCapture(event.pointerId);
      }
      pos = startPos - dx;
      samples.push({ t: event.timeStamp, pos });
      // 최근 0.1초만 남겨서 놓을 때 속도를 잼
      while (samples.length > 2 && event.timeStamp - samples[0].t > 100)
        samples.shift();
    };

    const onPointerUp = (event: PointerEvent) => {
      if (event.pointerId !== pointerId) return;
      pointerId = null;
      if (!movedRef.current) return;
      delete viewport.dataset.dragging;
      viewport.style.opacity = "1";
      const first = samples[0];
      const lastSample = samples[samples.length - 1];
      const elapsed = (lastSample.t - first.t) / 1000;
      const flingVelocity =
        elapsed > 0 && event.timeStamp - lastSample.t < 80
          ? (lastSample.pos - first.pos) / elapsed
          : 0;
      settleTo(reduceMotion ? 0 : flingVelocity);
    };

    // 브라우저가 세로 스크롤로 가져가면(pointercancel) 끌던 자리에서 가까운 카드로
    const onPointerCancel = (event: PointerEvent) => {
      if (event.pointerId !== pointerId) return;
      pointerId = null;
      delete viewport.dataset.dragging;
      if (movedRef.current) settleTo(0);
    };

    // ── 트랙패드 가로 스크롤 (세로가 더 크면 페이지 스크롤 그대로) ──
    const onWheel = (event: WheelEvent) => {
      if (Math.abs(event.deltaX) <= Math.abs(event.deltaY)) return;
      event.preventDefault();
      const unit = event.deltaMode === 1 ? 16 : 1;
      if (mode !== "wheel") velocity = 0;
      mode = "wheel";
      viewport.style.opacity = "1";
      pos += event.deltaX * unit;
      window.clearTimeout(wheelTimer);
      wheelTimer = window.setTimeout(() => settleTo(0), WHEEL_IDLE);
    };

    const onResize = () => {
      measure();
      lastDepth.fill(Number.NaN);
      render();
    };

    // 화면에 보일 때만 돌림
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) start();
      else stop();
    });
    observer.observe(viewport);

    viewport.addEventListener("pointerdown", onPointerDown);
    viewport.addEventListener("pointermove", onPointerMove);
    viewport.addEventListener("pointerup", onPointerUp);
    viewport.addEventListener("pointercancel", onPointerCancel);
    viewport.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("resize", onResize);
    // 폰 크기가 바뀌면(반응형 · 이미지 로딩) 카드 자리도 바뀜
    const slotObserver = new ResizeObserver(onResize);
    if (slot) slotObserver.observe(slot);

    return () => {
      slotObserver.disconnect();
      stop();
      observer.disconnect();
      window.clearTimeout(wheelTimer);
      viewport.removeEventListener("pointerdown", onPointerDown);
      viewport.removeEventListener("pointermove", onPointerMove);
      viewport.removeEventListener("pointerup", onPointerUp);
      viewport.removeEventListener("pointercancel", onPointerCancel);
      viewport.removeEventListener("wheel", onWheel);
      window.removeEventListener("resize", onResize);
    };
  }, [count, setCenter]);

  return (
    <section
      ref={viewportRef}
      aria-label="예시 카드 목록"
      // 끈 다음 손을 뗄 때 생기는 클릭은 막음 (카드를 누르려던 게 아님)
      onClickCapture={(event) => {
        if (movedRef.current) {
          event.preventDefault();
          event.stopPropagation();
          movedRef.current = false;
        }
      }}
      onDragStart={(event) => event.preventDefault()}
      className={cn(
        // 가로만 자름 (위아래는 떠오름 · 빛이 보이게). 세로 스와이프는 페이지 스크롤로 (touch-action: pan-y)
        "relative touch-pan-y overflow-x-clip py-10 select-none",
        // JS가 준비되기 전엔 숨김 (첫 진입 애니메이션이 서서히 보여줌)
        "opacity-0 data-ready:opacity-100",
        "cursor-grab data-dragging:cursor-grabbing",
      )}
    >
      <ul
        ref={trackRef}
        // --rail-w 기본값: JS가 재기 전 대략 같은 크기 (폰 속 300px 카드 × 폰 줄임 비율)
        className="relative flex w-max items-center will-change-transform [--rail-w:11.0625rem] md:[--rail-w:11.8rem] xl:[--rail-w:11.0625rem]"
      >
        {copies.map((copy) =>
          cards.map((card, index) => {
            const flat = copy * count + index;
            return (
              <li
                // 같은 카드가 벌마다 한 번씩 → 벌 번호까지 넣어 key가 겹치지 않게
                key={`${copy}-${index}-${card.format}`}
                ref={(element) => {
                  if (element) itemRefs.current[flat] = element;
                }}
                // 가운데 벌만 읽힘 (복제한 벌은 같은 내용)
                aria-hidden={copy === 1 ? undefined : true}
                className={cn(
                  // 폭 = 폰 속 카드 자리 폭 (JS가 --rail-w로 넘김). 겹침도 폭에 비례
                  "relative isolate mx-[calc(var(--rail-w)*-0.04)] w-(--rail-w) shrink-0",
                  "z-(--rail-z) [filter:brightness(var(--rail-bright,1))] [scale:var(--rail-scale,1)] [transform:perspective(75rem)_rotateY(var(--rail-tilt,0deg))]",
                )}
              >
                <div className="transition-transform duration-300 ease-out hover:scale-105 motion-reduce:transition-none">
                  <MiniCard
                    poster={card.poster}
                    tier={card.tier}
                    format={card.format}
                    sizes="(min-width: 768px) 190px, 180px"
                    className="card-mini-shadow pointer-events-none aspect-5/7 h-auto w-full"
                  />
                </div>
              </li>
            );
          }),
        )}
      </ul>
    </section>
  );
};

export default HeroCardRail;
