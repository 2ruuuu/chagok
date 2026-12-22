"use client";

import Image from "next/image";
import {
  type KeyboardEvent,
  type ReactNode,
  useEffect,
  useRef,
  useState,
} from "react";
import { cn } from "@/lib/cn";
import cinemaThumb from "../../_assets/cinema-thumb.webp";
import cinemaTicket from "../../_assets/cinema-ticket.webp";
import ticketCutout from "../../_assets/cinema-ticket-cutout.webp";
import paperTicket from "../../_assets/paper-ticket.webp";
import ticketMorph1 from "../../_assets/ticket-morph-1.webp";
import ticketMorph2 from "../../_assets/ticket-morph-2.webp";
import ticketMorph3 from "../../_assets/ticket-morph-3.webp";
import ticketMorph4 from "../../_assets/ticket-morph-4.webp";
import ticketMorph5 from "../../_assets/ticket-morph-5.webp";
import { TWO_COLUMN } from "../../_constants";
import PhoneMockup from "../PhoneMockup";
import { ActiveStepContext } from "./ReplayOnSelect";

/** 티켓 인증 → 카드 발급 → 컬렉션 (ticket-verify.md 흐름) */
const CARD_FLOW_STEPS = [
  {
    title: "영화 티켓 인증하기",
    description: "CGV·롯데시네마·메가박스에서 관람한 영화의 티켓을 인증해요.",
  },
  {
    title: "관람 정보 확인하기",
    description: "영화와 관람 정보를 확인하고, 나만의 기록을 완성해요.",
  },
  {
    title: "영화 카드 발급받기",
    description: "인증한 영화가 상영관에 따른 특별한 카드로 만들어져요.",
  },
];

const PANEL_ID = (index: number) => `card-flow-step-${index}`;

/**
 * 폰 화면 3장: 티켓 읽는 중 · 관람 정보 확인 · 카드 발급 (CardFlowSection screens 순서). 화면 번호 = 단계 번호.
 * 컬렉션은 바로 다음 섹션(모으는 즐거움)이 이어받아서 여기서는 카드 발급에서 끝냄
 */

/**
 * 고정 구간 스크롤 비율(0~1) 나누기 (영화관 → 종이 티켓 → 폰 → 인증 → 카드)
 * - PHOTO: 영화관 사진이 어두워지며 사라짐. 시작하자마자 사진 속 티켓 자리에 같은 종이 티켓이 덮임.
 *   티켓이 손에서 많이 움직이기 전에 거의 다 사라지게 짧게 (길면 사진 속 손 · 엄지가 움직이는 티켓 위에 흐리게 남음)
 * - LIFT: 종이 티켓이 엄지 밑에서 빠져나와 폰이 놓일 자리로 옮겨지며 기울기가 펴짐
 * - PHONE: 티켓이 자리 잡는 동안 폰이 아래에서 올라와 티켓 뒤에 놓임 (왼쪽 단계 목록도 같이).
 *   폰은 처음부터 티켓 읽는 중 화면(빈 상자). 인증 시작 화면이었다가 바꾸면 티켓 밑에서 아래 버튼만 깜빡여 보임
 * - FLY: 폰이 다 올라오기 직전부터 티켓이 상자로 들어감 (멈춰 기다리는 구간 없이 이어서)
 * - READING_FROM: 티켓이 상자에 닿는 때. 날아온 티켓은 사라지고 상자 속 같은 그림 + 스캔 선이 보임
 * - STEPS_FROM: 여기부터 남은 2단계(관람 정보 · 카드 발급)를 같은 길이로 나눔
 */
const PHOTO = { start: 0.066, end: 0.144 };
const LIFT = { start: 0.1, end: 0.221 };
const PHONE = { start: 0.177, end: 0.265 };
const FLY = { start: 0.26, end: 0.387 };
const READING_FROM = 0.387;
const STEPS_FROM = 0.52;
/** 남은 단계 수 (관람 정보 · 카드 발급) */
const LATER_STEPS = 2;
/** 폰이 올라오는 거리 (px) */
const PHONE_RISE = 56;
/** 폰 자리에 놓인 티켓 크기 (폰 높이 대비) */
const TICKET_HOLD_HEIGHT = 0.78;
/**
 * 사진에서 오린 티켓(영화관 조명 · 종이 결) → 원래 티켓 그림(paper-ticket.webp)으로 바뀌는 구간.
 * 손에서 빠져나와 움직이는 동안, 글자 자리 · 종이 색이 조금씩 원래 티켓 쪽으로 옮겨 가는 중간 그림(ticket-morph-1~5)을 차례로 이어 보여 줌
 * → 두 그림을 그냥 겹칠 때처럼 글자가 두 겹으로 보이지 않고, 색도 서서히 밝아짐
 */
const MORPH = { start: 0.11, end: 0.2 };
/** 사진 속 티켓 → 중간 그림들 → 원래 티켓 순서 */
const TICKET_FRAMES = [
  ticketCutout,
  ticketMorph1,
  ticketMorph2,
  ticketMorph3,
  ticketMorph4,
  ticketMorph5,
  paperTicket,
];
const PAPER_RATIO = paperTicket.width / paperTicket.height;
/** 영화관 사진(_assets/cinema-ticket.webp, 1672×941) 속 티켓: 가운데 · 크기 · 기울기 (그림 픽셀 기준, 윤곽을 겹쳐 보며 잰 값) */
const PHOTO_TICKET = { x: 1120, y: 491, width: 396, height: 660, rotate: 4.9 };
/**
 * 사진 속 엄지 중 티켓 위에 걸친 부분만 오려 낸 그림(_assets/cinema-thumb.webp)이 사진에서 놓인 자리 (그림 픽셀).
 * 티켓 누끼 위에 얹어서, 티켓이 덮일 때 엄지가 사라지지 않고 티켓만 엄지 밑에서 빠져나가게
 */
const PHOTO_THUMB = { x: 1205, y: 555 };

/** 스크롤 비율 → 폰 화면(= 단계) 번호 */
const screenAt = (progress: number) => {
  if (progress < STEPS_FROM) return 0;
  const segment = (1 - STEPS_FROM) / LATER_STEPS;
  return (
    1 + Math.min(LATER_STEPS - 1, Math.floor((progress - STEPS_FROM) / segment))
  );
};

/** 단계 → 그 단계로 스크롤할 위치 (비율) */
const stepProgress = (step: number) =>
  step === 0
    ? (READING_FROM + STEPS_FROM) / 2
    : STEPS_FROM + (step - 0.5) * ((1 - STEPS_FROM) / LATER_STEPS);

const clamp01 = (value: number) => Math.min(1, Math.max(0, value));
const lerp = (from: number, to: number, t: number) => from + (to - from) * t;
const easeOut = (t: number) => 1 - (1 - t) ** 3;
const easeInOut = (t: number) =>
  t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2;
/** progress가 구간 안 어디쯤인지 (0~1) */
const within = (progress: number, range: { start: number; end: number }) =>
  clamp01((progress - range.start) / (range.end - range.start));

type Pose = {
  x: number;
  y: number;
  width: number;
  height: number;
  rotate: number;
};

const mixPose = (from: Pose, to: Pose, t: number): Pose => ({
  x: lerp(from.x, to.x, t),
  y: lerp(from.y, to.y, t),
  width: lerp(from.width, to.width, t),
  height: lerp(from.height, to.height, t),
  rotate: lerp(from.rotate, to.rotate, t),
});

/** 화면에 그려진 영화관 사진(object-cover)의 그림 픽셀 → 화면 좌표 변환 (배율 · 원점) */
const photoFrame = (image: HTMLElement) => {
  const rect = image.getBoundingClientRect();
  const [posX = 50, posY = 50] = getComputedStyle(image)
    .objectPosition.split(" ")
    .map((value) => Number.parseFloat(value));
  const scale = Math.max(
    rect.width / cinemaTicket.width,
    rect.height / cinemaTicket.height,
  );
  return {
    scale,
    left: rect.left + ((rect.width - cinemaTicket.width * scale) * posX) / 100,
    top: rect.top + ((rect.height - cinemaTicket.height * scale) * posY) / 100,
  };
};

/**
 * 섹션을 화면에 고정하고 스크롤로 단계를 넘기는 조건: 태블릿 폭 이상 + 폰 목업이 들어갈 높이.
 * 아래 클래스의 [@media(...)] 조건과 같게 유지 (낮은 화면 · 모바일은 고정 없이 눌러서 고름)
 * 고정될 때 영화관 사진: 가로로 넓은 화면(3:2 이상)은 섹션 전체 배경, 그보다 좁으면(세로 태블릿) 오른쪽 칸에만
 */
const PIN_QUERY = "(min-width: 48rem) and (min-height: 44rem)";
/** 스크롤로 단계를 고른 뒤 버튼으로 이동하는 동안은 스크롤 위치로 단계를 바꾸지 않음 (부드러운 이동 끝날 때까지) */
const SCROLL_LOCK_MS = 1000;

interface CardFlowStepsProps {
  /** 라벨 · 제목 · 설명 묶음 */
  heading: ReactNode;
  /** 폰 화면 3장 (375 × 815, 단계 순서) */
  screens: ReactNode[];
}

/**
 * 영화 관람 기록 섹션의 움직이는 부분: 영화관 → 종이 티켓 → 인증 → 카드 발급 → 컬렉션을 스크롤로 넘김 (시간에 따른 자동 전환 없음).
 * - 태블릿(md)부터 고정: 왼쪽 제목 + 단계 목록, 오른쪽 시각 요소. 섹션이 화면에 붙은 채 스크롤만큼 이야기가 진행 (토스 방식)
 *   1) 영화관: 티켓을 든 손 사진 (넓은 화면은 섹션 배경 전체, 세로 태블릿은 오른쪽 칸). 왼쪽은 제목만
 *   2) 종이 티켓: 사진 속 티켓 자리에 그 티켓 누끼(cinema-ticket-cutout.webp, 사진에서 오려 똑바로 세우고 엄지 자리를 메운 것)가
 *      덮이고, 엄지 밑에서 빠져나와 폰이 놓일 자리로 옮겨지며 그림자가 생김. 그동안 손 · 영화관은 어두워지며 사라짐.
 *      움직이는 동안 원래 티켓 그림(paper-ticket.webp)으로 서서히 바뀜 (MORPH, 폰 · 상자 속은 원래 티켓)
 *   3) 인증: 티켓이 자리 잡는 동안 뒤로 폰(읽는 중 화면, 빈 상자)이 아래에서 올라오고 단계 목록이 나타남, 이어서 티켓이 상자로 들어감
 *   4) 관람 정보 확인 → 카드 발급(카드 등장). 컬렉션은 다음 섹션이 이어받음
 *   티켓 · 엄지 위치 · 크기는 매 프레임 실제 DOM(사진 · 폰 · 티켓 상자)에서 계산. 위로 스크롤하면 그대로 거꾸로. 단계를 누르면 그 위치로 스크롤
 * - 모바일 · 낮은 화면: 고정 없이 제목 → 영화관 사진(16:9 전체, 손 · 티켓 안 잘림) → 폰 → 단계, 단계를 눌러서 고름
 *   (낮은 태블릿 화면은 두 칸이라 사진 없이 제목 · 단계 + 폰)
 * - 동작 줄이기: 옮겨지는 티켓 없이 사진 · 폰이 스크롤만큼 나타나고 사라짐
 * - 단계: 고른 것만 밝게 + 설명 펼침. 각 단계는 버튼(aria-expanded), 위아래(좌우) 화살표 · Home · End로 옮겨 다님
 * - 사진 · 폰 · 티켓은 꾸밈이라 화면 읽기에서 숨김
 */
const CardFlowSteps = ({ heading, screens }: CardFlowStepsProps) => {
  // 지금 보이는 폰 화면 (= 밝아지는 단계)
  const [screen, setScreen] = useState(0);
  const buttonRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const trackRef = useRef<HTMLDivElement>(null);
  const stickyRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const phoneRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLOListElement>(null);
  const ticketRef = useRef<HTMLDivElement>(null);
  const thumbRef = useRef<HTMLDivElement>(null);
  const photoWideRef = useRef<HTMLImageElement>(null);
  const photoBoxRef = useRef<HTMLImageElement>(null);
  const lockUntilRef = useRef(0);
  const count = CARD_FLOW_STEPS.length;
  const active = screen;

  /** 고정 구간에서 스크롤한 비율 계산에 쓰는 값 (고정되지 않으면 null) */
  const measurePin = () => {
    const track = trackRef.current;
    const sticky = stickyRef.current;
    if (!track || !sticky || !window.matchMedia(PIN_QUERY).matches) return null;
    const rect = track.getBoundingClientRect();
    const stickyTop = Number.parseFloat(getComputedStyle(sticky).top) || 0;
    const range = rect.height - sticky.offsetHeight;
    return { rect, stickyTop, range };
  };

  /** 지금 화면에 그려진 영화관 사진 (넓은 화면용 · 오른쪽 칸용 중 하나) */
  const visiblePhoto = () =>
    [photoWideRef.current, photoBoxRef.current].find(
      (element) => element && element.getClientRects().length > 0,
    ) ?? null;

  /** 고정 안 될 때: 스크롤로 넣은 값 지우기 (CSS 기본 모습으로) */
  const resetStage = () => {
    for (const element of [
      photoWideRef.current?.parentElement,
      photoBoxRef.current?.parentElement,
      phoneRef.current,
      listRef.current,
      stickyRef.current?.querySelector<HTMLElement>("[data-ticket-fill]"),
    ]) {
      element?.style.removeProperty("opacity");
      element?.style.removeProperty("transform");
      element?.style.removeProperty("pointer-events");
    }
  };

  /** 영화관 사진 · 폰 · 단계 목록 · 종이 티켓 · 엄지를 스크롤 비율에 맞춤 */
  const placeStage = (progress: number) => {
    const sticky = stickyRef.current;
    const stage = stageRef.current;
    const phone = phoneRef.current;
    const list = listRef.current;
    const ticket = ticketRef.current;
    const thumb = thumbRef.current;
    const photo = visiblePhoto();
    const target = sticky?.querySelector<HTMLElement>("[data-ticket-target]");
    if (!sticky || !stage || !phone || !list) return;

    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    const photoGone = within(progress, PHOTO);
    const phoneShown = within(progress, PHONE);

    if (photo?.parentElement) {
      photo.parentElement.style.opacity = `${1 - photoGone}`;
    }
    phone.style.opacity = `${phoneShown}`;
    phone.style.transform = reduceMotion
      ? ""
      : `translateY(${(1 - easeOut(phoneShown)) * PHONE_RISE}px)`;
    list.style.opacity = `${phoneShown}`;
    list.style.pointerEvents = phoneShown < 1 ? "none" : "";

    if (!ticket || !thumb || !photo || !target) return;
    const base = sticky.getBoundingClientRect();
    const frame = photoFrame(photo);
    const stageRect = stage.getBoundingClientRect();
    const targetRect = target.getBoundingClientRect();
    const holdHeight = phone.offsetHeight * TICKET_HOLD_HEIGHT;
    const inPhoto: Pose = {
      x: frame.left + PHOTO_TICKET.x * frame.scale,
      y: frame.top + PHOTO_TICKET.y * frame.scale,
      width: PHOTO_TICKET.width * frame.scale,
      height: PHOTO_TICKET.height * frame.scale,
      rotate: PHOTO_TICKET.rotate,
    };
    const hold: Pose = {
      x: stageRect.left + stageRect.width / 2,
      y: stageRect.top + stageRect.height / 2,
      width: holdHeight * PAPER_RATIO,
      height: holdHeight,
      rotate: 0,
    };
    const inBox: Pose = {
      x: targetRect.left + targetRect.width / 2,
      y: targetRect.top + targetRect.height / 2,
      width: targetRect.width,
      height: targetRect.height,
      rotate: 0,
    };
    const lifted = easeInOut(within(progress, LIFT));
    const flown = easeInOut(within(progress, FLY));
    const pose = mixPose(mixPose(inPhoto, hold, lifted), inBox, flown);

    ticket.style.width = `${pose.width}px`;
    ticket.style.height = `${pose.height}px`;
    ticket.style.borderRadius = `${lerp(
      3,
      Number.parseFloat(getComputedStyle(target).borderTopLeftRadius) || 0,
      flown,
    )}px`;
    ticket.style.transform = `translate3d(${pose.x - base.left - pose.width / 2}px, ${pose.y - base.top - pose.height / 2}px, 0) rotate(${pose.rotate}deg)`;
    // 지금 그림(아래, 다 보임) 위에 다음 그림을 서서히 얹음. 나머지는 숨김
    const frames = ticket.querySelectorAll<HTMLElement>("[data-ticket-frame]");
    const morphed = easeInOut(within(progress, MORPH)) * (frames.length - 1);
    const current = Math.min(Math.floor(morphed), frames.length - 2);
    frames.forEach((frame, index) => {
      frame.style.opacity =
        index === current
          ? "1"
          : index === current + 1
            ? `${morphed - current}`
            : "0";
    });
    // 그림자는 손에서 떨어질수록 생김 (손에 있을 땐 사진 속 그림자뿐), 상자에 들어가면서 사라짐
    ticket.style.boxShadow = `0 ${16 * lifted}px ${40 * lifted}px rgb(0 0 0 / ${0.45 * lifted * (1 - flown)})`;
    // 사진이 사라지기 시작하면 바로 덮고(사진에서 오린 같은 그림이라 이어져 보임), 읽는 중 화면이 되면 상자 속 그림과 겹쳐 사라짐
    const reading = progress >= READING_FROM;
    const fill = target.querySelector<HTMLElement>("[data-ticket-fill]");
    if (fill) fill.style.opacity = reading ? "1" : "0";
    ticket.style.transition = reading ? "opacity 500ms ease-out" : "none";
    ticket.style.opacity = reading ? "0" : `${clamp01(photoGone / 0.25)}`;

    // 엄지: 사진 속 자리에 그대로. 손보다 조금 빨리 사라짐 (움직이는 티켓 위에 흐리게 남지 않게)
    thumb.style.width = `${cinemaThumb.width * frame.scale}px`;
    thumb.style.height = `${cinemaThumb.height * frame.scale}px`;
    thumb.style.transform = `translate3d(${frame.left + PHOTO_THUMB.x * frame.scale - base.left}px, ${frame.top + PHOTO_THUMB.y * frame.scale - base.top}px, 0)`;
    thumb.style.opacity = `${(1 - photoGone) ** 2}`;
  };

  // 스크롤 위치 → 화면 · 사진 · 폰 · 티켓 (고정된 동안만). 프레임마다 한 번만 계산
  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const pin = measurePin();
      if (!pin || pin.range <= 0) {
        resetStage();
        return;
      }
      const progress = clamp01((pin.stickyTop - pin.rect.top) / pin.range);
      placeStage(progress);
      if (performance.now() < lockUntilRef.current) return;
      setScreen(screenAt(progress));
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  });
  /** 단계 고르기: 고정 중이면 그 단계 구간으로 스크롤, 아니면 그 단계 화면으로 */
  const select = (index: number) => {
    const pin = measurePin();
    if (!pin) {
      setScreen(index);
      return;
    }
    const progress = stepProgress(index);
    setScreen(screenAt(progress));
    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    lockUntilRef.current = performance.now() + SCROLL_LOCK_MS;
    window.scrollTo({
      top: window.scrollY + pin.rect.top - pin.stickyTop + progress * pin.range,
      behavior: reduceMotion ? "auto" : "smooth",
    });
  };

  const handleKeyDown = (event: KeyboardEvent, index: number) => {
    const next = {
      ArrowDown: (index + 1) % count,
      ArrowRight: (index + 1) % count,
      ArrowUp: (index - 1 + count) % count,
      ArrowLeft: (index - 1 + count) % count,
      Home: 0,
      End: count - 1,
    }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    select(next);
    buttonRefs.current[next]?.focus({ preventScroll: true });
  };

  return (
    // 고정 구간: 높이만큼 스크롤하는 동안 안쪽(sticky)이 헤더 아래에 붙어 있음
    <div
      ref={trackRef}
      className="relative [@media(min-width:48rem)_and_(min-height:44rem)]:h-[440svh]"
    >
      <div
        ref={stickyRef}
        className="relative [@media(min-width:48rem)_and_(min-height:44rem)]:sticky [@media(min-width:48rem)_and_(min-height:44rem)]:top-16 [@media(min-width:48rem)_and_(min-height:44rem)]:flex [@media(min-width:48rem)_and_(min-height:44rem)]:h-[calc(100svh-4rem)] [@media(min-width:48rem)_and_(min-height:44rem)]:items-center xl:[@media(min-width:48rem)_and_(min-height:44rem)]:top-18 xl:[@media(min-width:48rem)_and_(min-height:44rem)]:h-[calc(100svh-4.5rem)]"
      >
        {/* 영화관 사진: 가로로 넓은 고정 화면에서 섹션 배경 전체 (섹션이 overflow-x-clip이라 화면 폭으로 펼쳐도 가로 스크롤 없음) */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-y-0 left-1/2 hidden w-screen -translate-x-1/2 [@media(min-width:48rem)_and_(min-height:44rem)_and_(min-aspect-ratio:3/2)]:block"
        >
          <Image
            ref={photoWideRef}
            src={cinemaTicket}
            alt=""
            fill
            sizes="100vw"
            loading="eager"
            unoptimized
            className="object-cover"
          />
          {/* 왼쪽 제목이 잘 읽히게 + 위아래 가장자리를 페이지 배경과 이어 줌 */}
          <span className="absolute inset-y-0 left-0 w-3/5 bg-linear-to-r from-background-alternative/80 to-transparent" />
          <span className="absolute inset-x-0 top-0 h-24 bg-linear-to-b from-background-alternative to-transparent" />
          <span className="absolute inset-x-0 bottom-0 h-24 bg-linear-to-t from-background-alternative to-transparent" />
        </div>

        <div
          className={cn(
            "relative grid w-full gap-14 md:gap-y-10 xl:gap-y-12",
            TWO_COLUMN,
          )}
        >
          <div className="md:col-start-1 md:row-start-1 md:self-end">
            {heading}
          </div>

          {/* 영화관 사진: 모바일은 제목 아래 16:9 전체(손 · 티켓 안 잘림), 세로 태블릿 고정 화면은 오른쪽 칸을 채움 (티켓이 가운데 오게 75%) */}
          <div
            aria-hidden
            className="relative -mb-4 aspect-1672/941 overflow-hidden rounded-2xl md:hidden md:[@media(min-height:44rem)_and_(max-aspect-ratio:1499/1000)]:col-start-2 md:[@media(min-height:44rem)_and_(max-aspect-ratio:1499/1000)]:row-span-2 md:[@media(min-height:44rem)_and_(max-aspect-ratio:1499/1000)]:row-start-1 md:[@media(min-height:44rem)_and_(max-aspect-ratio:1499/1000)]:mb-0 md:[@media(min-height:44rem)_and_(max-aspect-ratio:1499/1000)]:block md:[@media(min-height:44rem)_and_(max-aspect-ratio:1499/1000)]:aspect-auto"
          >
            <Image
              ref={photoBoxRef}
              src={cinemaTicket}
              alt=""
              fill
              sizes="100vw"
              loading="eager"
              unoptimized
              className="object-cover object-[75%_50%]"
            />
          </div>

          <div
            ref={stageRef}
            aria-hidden
            className="relative flex justify-center md:col-start-2 md:row-span-2 md:row-start-1 md:items-center"
          >
            {/* 폰: 고정 화면에서는 티켓 뒤로 나타남 (투명도 · 위치는 placeStage) */}
            <div
              ref={phoneRef}
              className="relative will-change-[opacity,transform]"
            >
              <div className="relative">
                <PhoneMockup size="large">
                  <ActiveStepContext value={screen}>
                    <div className="relative h-203.75 w-93.75">
                      {screens.map((item, index) => (
                        <div
                          // biome-ignore lint/suspicious/noArrayIndexKey: 순서가 고정된 화면 목록
                          key={index}
                          className={cn(
                            "absolute inset-0 transition-[opacity,translate] duration-500 ease-out motion-reduce:transition-none",
                            index === screen
                              ? "translate-y-0 opacity-100"
                              : "translate-y-4 opacity-0",
                          )}
                        >
                          {item}
                        </div>
                      ))}
                    </div>
                  </ActiveStepContext>
                </PhoneMockup>
              </div>
            </div>
          </div>

          <ol
            ref={listRef}
            className="mx-auto w-full max-w-120 border-b border-line-alternative md:col-start-1 md:row-start-2 md:mx-0 md:max-w-none md:self-start"
          >
            {CARD_FLOW_STEPS.map((step, index) => {
              const isActive = index === active;
              return (
                <li
                  key={step.title}
                  className="border-t border-line-alternative"
                >
                  <h3>
                    <button
                      ref={(element) => {
                        buttonRefs.current[index] = element;
                      }}
                      type="button"
                      aria-expanded={isActive}
                      aria-controls={PANEL_ID(index)}
                      onClick={() => select(index)}
                      onKeyDown={(event) => handleKeyDown(event, index)}
                      className={cn(
                        "flex w-full cursor-pointer items-baseline gap-3 rounded-xs pt-6 text-left text-heading2 break-keep transition-colors duration-300 outline-none focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary-40 motion-reduce:transition-none md:gap-4 md:pt-5 md:text-heading2 xl:text-heading1",
                        isActive
                          ? "text-label-strong"
                          : "pb-6 text-neutral-50 hover:text-neutral-30 md:pb-5",
                      )}
                    >
                      <span
                        className={cn(
                          "text-label2 font-semibold tabular-nums md:text-label1",
                          isActive ? "text-label-strong" : "text-neutral-50",
                        )}
                      >
                        {String(index + 1).padStart(2, "0")}
                      </span>
                      {step.title}
                    </button>
                  </h3>
                  {/* 설명: 고른 단계만 펼침 (높이 0fr → 1fr) */}
                  <div
                    id={PANEL_ID(index)}
                    aria-hidden={!isActive}
                    className={cn(
                      "grid transition-[grid-template-rows,opacity] duration-300 ease-out motion-reduce:transition-none",
                      isActive
                        ? "grid-rows-[1fr] opacity-100"
                        : "grid-rows-[0fr] opacity-0",
                    )}
                  >
                    <p className="overflow-hidden pl-8 text-body1 break-keep text-neutral-30 md:pl-10 xl:text-heading3 xl:font-medium">
                      <span className="block pt-2 pb-6 md:pb-5 xl:pt-3">
                        {step.description}
                      </span>
                    </p>
                  </div>
                </li>
              );
            })}
          </ol>
        </div>

        {/*
          종이 티켓 누끼 (위치 · 크기 · 그림자 · 투명도는 placeStage가 정함). 고정되는 화면 + 동작 줄이기 아닐 때만.
          그림은 object-cover: 상자(160×224)가 티켓보다 넓적해서, 상자로 들어가는 동안 늘어나지 않고 위아래만 잘려
          상자 속 그림(같은 object-cover)과 딱 겹침
        */}
        <div
          ref={ticketRef}
          aria-hidden
          className="pointer-events-none absolute top-0 left-0 z-10 hidden overflow-hidden opacity-0 will-change-transform [@media(min-width:48rem)_and_(min-height:44rem)_and_(prefers-reduced-motion:no-preference)]:block"
        >
          {TICKET_FRAMES.map((frame, index) => (
            <Image
              key={frame.src}
              data-ticket-frame
              src={frame}
              alt=""
              sizes="(min-width: 768px) 360px, 160px"
              loading="eager"
              preload={index === 0}
              className={cn(
                "absolute inset-0 size-full object-cover",
                index > 0 && "opacity-0",
              )}
            />
          ))}
        </div>
        {/* 사진 속 엄지 (티켓 위에 걸친 부분만). 티켓보다 위라서 티켓이 엄지 밑에서 빠져나감 */}
        <div
          ref={thumbRef}
          aria-hidden
          className="pointer-events-none absolute top-0 left-0 z-20 hidden [@media(min-width:48rem)_and_(min-height:44rem)_and_(prefers-reduced-motion:no-preference)]:block"
        >
          <Image
            src={cinemaThumb}
            alt=""
            fill
            unoptimized
            loading="eager"
            className="object-fill"
          />
        </div>
      </div>
    </div>
  );
};

export default CardFlowSteps;
