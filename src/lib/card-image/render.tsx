import { ImageResponse } from "next/og";
import type { CardTier } from "@/lib/cards/tier";
import { loadCardImageFonts } from "./fonts";

/**
 * 카드 공유 · 저장 이미지 (ticket-verify.md 8번 화면, 카드 상세 화면 구성).
 * 흐린 포스터 배경 + 카드 앞면(등급 테두리 + 포스터 + 명판) + 제목 + 개봉일 | 국가 | 장르 (VERIFIED 배지는 2026-12-06 없앰)
 * 1080×1920 (인스타 스토리 비율). next/og(Satori)라 블러 · 3D · 홀로그램 같은 CSS 효과는 못 씀
 * -> 배경 블러는 작은 포스터(w92)를 크게 늘려서 흐리게 보이게 함
 * -> 등급 테두리는 앱 카드(CardFrame)를 가만히 있는 모습(기울이지 않음)으로 다시 그림, 반짝이 · 무지개는 뺌
 */

export const CARD_IMAGE_WIDTH = 1080;
export const CARD_IMAGE_HEIGHT = 1920;

// 배경 포스터: 작은 포스터(w92)를 화면보다 1.6배 크게 늘려 글자 · 얼굴이 안 읽히게 흐리게
const BACKGROUND_SCALE = 1.6;
const BACKGROUND_WIDTH = CARD_IMAGE_WIDTH * BACKGROUND_SCALE;
const BACKGROUND_HEIGHT = CARD_IMAGE_HEIGHT * BACKGROUND_SCALE;

const CARD_WIDTH = 600;
const CARD_HEIGHT = 840; // 5:7

// 등급 테두리 크기: CardFrame과 같은 비율 (카드 폭 기준 테두리 3.4%, 아래 명판 11%, 포스터 창 모서리 2.6%)
const FRAME_BORDER = Math.round(CARD_WIDTH * 0.034);
const FRAME_BOTTOM = Math.round(CARD_WIDTH * 0.11);
const WINDOW_RADIUS = Math.round(CARD_WIDTH * 0.026);
const PLATE_INSET = Math.round(CARD_WIDTH * 0.046);

type FramedTier = Exclude<CardTier, "standard">;

type FrameColors = {
  dark: string;
  mid: string;
  /** 금속 그러데이션 양 끝 (앱에서 가운데 보이는 구간의 끝 색, frameBackground 참고) */
  start: string;
  end: string;
  /** 명판 글자 (레드는 금박 foil) */
  ink: string;
  /** 반사광 세기 (0~1) */
  shine: number;
  /** 헤어라인 세기 (0~1, 다이아는 금속이 아니라 0) */
  grain: number;
  /** 포스터 창 테 */
  rim: string;
};

/**
 * 등급별 테두리 색 (card-effects.css frame-* 값).
 * Satori는 CSS 변수 · color-mix를 못 읽어서, color-mix(in oklch, ...)를 계산한 hex로 적음
 * -> frame-* 색을 바꾸면 여기도 같이 바꾸기
 */
const FRAME_COLORS: Record<FramedTier, FrameColors> = {
  bronze: {
    dark: "#322011",
    mid: "#68462b",
    start: "#533721",
    end: "#ad774c",
    ink: "#e6c5ac",
    shine: 0.1,
    grain: 0.04,
    rim: "rgba(0,0,0,0.55)",
  },
  silver: {
    dark: "#343639",
    mid: "#c3c8d0",
    start: "#8c9096",
    end: "#dfe1e5",
    ink: "#171819",
    shine: 0.45,
    grain: 0.07,
    rim: "rgba(0,0,0,0.55)",
  },
  gold: {
    dark: "#64491b",
    mid: "#f1b933",
    start: "#bb8e2a",
    end: "#f6d27b",
    ink: "#231705",
    shine: 0.55,
    grain: 0.07,
    rim: "rgba(0,0,0,0.55)",
  },
  diamond: {
    dark: "#7798c7",
    mid: "#bbd4f9",
    start: "#a1bde6",
    end: "#ebf2fd",
    ink: "#0b2d5e",
    shine: 0.45,
    grain: 0,
    rim: "rgba(0,0,0,0.55)",
  },
  red: {
    dark: "#1e0203",
    mid: "#630710",
    start: "#48050b",
    end: "#8f1d14",
    ink: "#e3a948",
    shine: 0.28,
    grain: 0.03,
    // 포스터 창 가는 금 테 (frame-red --window-rim)
    rim: "#b78738",
  },
};

// 레드 명판 금박 글자 (foil-metal, 가만히 있을 때 가운데)
// 앱은 250%로 깔고 가운데만 보여줌 -> 보이는 30~70% 구간만 옮겨 적음 (어두운 양 끝까지 그리면 첫 · 끝 글자가 바탕에 묻힘)
const FOIL_GOLD =
  "linear-gradient(100deg, #f0d09e 0%, #e3a948 37.5%, #f7e6cc 87.5%, #e4d1b3 100%)";

/**
 * card-frame 바탕 (포인터가 가운데일 때 보이는 모습): 반사광 한 줄 + 헤어라인 + 금속 그러데이션.
 * 앱은 그러데이션을 크게(반사광 300% · 금속 220%) 깔고 가운데를 보여주는데, Satori는 배경 크기 · 위치를
 * 제대로 못 그려서 이음새가 생김 -> 보이는 구간만 100% 크기로 옮겨 적음
 * - 금속: 220%의 27~73% 구간 = start -> dark(32%) -> mid(72%) -> end
 * - 반사광: 300%의 45~55% -> 35~65%
 */
const frameBackground = ({
  dark,
  mid,
  start,
  end,
  shine,
  grain,
}: FrameColors) =>
  [
    `linear-gradient(115deg, rgba(255,255,255,0) 35%, rgba(255,255,255,${shine}) 50%, rgba(255,255,255,0) 65%)`,
    `repeating-linear-gradient(90deg, rgba(255,255,255,${grain}) 0px, rgba(255,255,255,${grain}) 2px, rgba(255,255,255,0) 2px, rgba(255,255,255,0) 6px)`,
    `linear-gradient(155deg, ${start} 0%, ${dark} 32%, ${mid} 72%, ${end} 100%)`,
  ].join(", ");

const isFramedTier = (tier: CardTier): tier is FramedTier =>
  tier !== "standard";

export type CardImageData = {
  title: string;
  /** TMDB 포스터 URL (w342 등). 없으면 회색 카드 */
  posterUrl: string | null;
  /** 2026.07.15. */
  releasedAt: string;
  country: string;
  genres: string[];
  /** 카드 등급 (lib/cards/tier.ts). 기본(standard)이면 테두리 없이 지금처럼 */
  tier: CardTier;
  /** 명판 왼쪽 포맷 (IMAX 등) */
  format: string;
  /** 명판 오른쪽 극장 (CGV 용산아이파크몰) */
  theater: string;
};

/** TMDB 이미지 크기만 바꿈 (/w342/ -> /w500/) */
const tmdbSize = (url: string, size: string) =>
  url.replace(/\/(w\d+|original)\//, `/${size}/`);

const POSTER_TIMEOUT_MS = 10_000;

/**
 * 포스터를 미리 받아 data URL로. 실패하면 throw (주소가 500으로 응답 -> 화면에 실패 안내)
 * 주소를 img에 그대로 넘기면 next/og가 실패해도 포스터만 빠진 이미지를 200으로 만들고, 그게 브라우저에 1시간 캐시됨
 */
const loadPoster = async (url: string) => {
  const response = await fetch(url, {
    signal: AbortSignal.timeout(POSTER_TIMEOUT_MS),
  });
  const type = response.headers.get("content-type") ?? "";
  if (!response.ok || !type.startsWith("image/")) {
    throw new Error(`포스터를 받지 못했어요: ${url} (${response.status})`);
  }
  const base64 = Buffer.from(await response.arrayBuffer()).toString("base64");
  return `data:${type};base64,${base64}`;
};

const CARD_SHADOW = "0 40px 100px rgba(0,0,0,0.55)";

export const renderCardImage = async (data: CardImageData) => {
  const [fonts, posterSrc, backgroundSrc] = await Promise.all([
    loadCardImageFonts(),
    data.posterUrl ? loadPoster(tmdbSize(data.posterUrl, "w780")) : null,
    data.posterUrl ? loadPoster(tmdbSize(data.posterUrl, "w92")) : null,
  ]);
  const meta = [data.releasedAt, data.country, data.genres.join(", ")].filter(
    Boolean,
  );
  const frame = isFramedTier(data.tier) ? FRAME_COLORS[data.tier] : null;

  // 명판 글자: 금속은 눌러 찍은 글자(plate-engrave), 레드는 금박(foil-metal)
  const plateText =
    data.tier === "red"
      ? {
          display: "flex",
          fontWeight: 600,
          color: "transparent",
          backgroundImage: FOIL_GOLD,
          backgroundClip: "text",
        }
      : {
          display: "flex",
          fontWeight: 600,
          color: frame?.ink,
          textShadow:
            "0 2px 0 rgba(255,255,255,0.45), 0 -1px 0 rgba(0,0,0,0.25)",
        };

  // 포스터: 등급 카드는 창 크기에 맞춰 잘림 (object-fit cover)
  const posterWidth = frame ? CARD_WIDTH - FRAME_BORDER * 2 : CARD_WIDTH;
  const posterHeight = frame
    ? CARD_HEIGHT - FRAME_BORDER - FRAME_BOTTOM
    : CARD_HEIGHT;
  const poster = posterSrc && (
    // biome-ignore lint/performance/noImgElement: next/og는 img만 씀
    <img
      src={posterSrc}
      alt=""
      width={posterWidth}
      height={posterHeight}
      style={{ width: posterWidth, height: posterHeight, objectFit: "cover" }}
    />
  );

  return new ImageResponse(
    <div
      style={{
        width: CARD_IMAGE_WIDTH,
        height: CARD_IMAGE_HEIGHT,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        position: "relative",
        backgroundColor: "#111111",
        fontFamily: "Pretendard",
      }}
    >
      {backgroundSrc && (
        // biome-ignore lint/performance/noImgElement: next/og는 img만 씀
        <img
          src={backgroundSrc}
          alt=""
          width={BACKGROUND_WIDTH}
          height={BACKGROUND_HEIGHT}
          style={{
            position: "absolute",
            top: (CARD_IMAGE_HEIGHT - BACKGROUND_HEIGHT) / 2,
            left: (CARD_IMAGE_WIDTH - BACKGROUND_WIDTH) / 2,
            width: BACKGROUND_WIDTH,
            height: BACKGROUND_HEIGHT,
            objectFit: "cover",
            opacity: 0.35,
          }}
        />
      )}
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          width: CARD_IMAGE_WIDTH,
          height: CARD_IMAGE_HEIGHT,
          backgroundImage:
            "linear-gradient(180deg, rgba(10,10,12,0.6) 0%, rgba(10,10,12,0.45) 45%, rgba(10,10,12,0.9) 100%)",
        }}
      />

      {frame ? (
        // 등급 카드: 금속 테두리 안 포스터 창 + 아래 명판 (CardFrame)
        <div
          style={{
            display: "flex",
            position: "relative",
            width: CARD_WIDTH,
            height: CARD_HEIGHT,
            borderRadius: 40,
            overflow: "hidden",
            backgroundColor: frame.mid,
            backgroundImage: frameBackground(frame),
            boxShadow: CARD_SHADOW,
          }}
        >
          <div
            style={{
              display: "flex",
              position: "absolute",
              top: FRAME_BORDER,
              left: FRAME_BORDER,
              right: FRAME_BORDER,
              bottom: FRAME_BOTTOM,
              borderRadius: WINDOW_RADIUS,
              overflow: "hidden",
              backgroundColor: "#151515",
              // 바깥 테 + 아래 밝은 턱 (card-art-window), 레드는 금 테
              boxShadow: `0 0 0 2px ${frame.rim}, 0 2px 0 2px rgba(255,255,255,0.28)`,
            }}
          >
            {poster}
            {/* 안쪽 가장자리 그늘: 프레임 안으로 들어가 보이게 */}
            <div
              style={{
                position: "absolute",
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                borderRadius: WINDOW_RADIUS,
                boxShadow: "inset 0 0 16px rgba(0,0,0,0.45)",
              }}
            />
          </div>
          <div
            style={{
              display: "flex",
              position: "absolute",
              left: PLATE_INSET,
              right: PLATE_INSET,
              bottom: 0,
              height: FRAME_BOTTOM,
              paddingTop: 6,
              alignItems: "center",
              justifyContent: "space-between",
              gap: 18,
            }}
          >
            <span style={{ ...plateText, fontSize: 23, letterSpacing: 2.8 }}>
              {data.tier === "red" ? "LANDMARK" : data.format}
            </span>
            <span
              style={{
                ...plateText,
                fontSize: 19,
                letterSpacing: 0.8,
                overflow: "hidden",
                whiteSpace: "nowrap",
                textOverflow: "ellipsis",
              }}
            >
              {data.tier === "red"
                ? `${data.theater} · ${data.format}`
                : data.theater}
            </span>
          </div>
        </div>
      ) : (
        <div
          style={{
            display: "flex",
            position: "relative",
            width: CARD_WIDTH,
            height: CARD_HEIGHT,
            borderRadius: 40,
            overflow: "hidden",
            backgroundColor: "#2a2a2e",
            border: "2px solid rgba(255,255,255,0.12)",
            boxShadow: CARD_SHADOW,
          }}
        >
          {poster}
        </div>
      )}

      <div
        style={{
          display: "flex",
          marginTop: 64,
          maxWidth: 920,
          color: "#ffffff",
          fontSize: 60,
          fontWeight: 600,
          lineHeight: 1.3,
          textAlign: "center",
          justifyContent: "center",
        }}
      >
        {data.title}
      </div>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 20,
          marginTop: 20,
          maxWidth: 920,
          color: "rgba(255,255,255,0.72)",
          fontSize: 32,
          fontWeight: 400,
        }}
      >
        {meta.map((item, index) => (
          <div
            key={item}
            style={{ display: "flex", alignItems: "center", gap: 20 }}
          >
            {index > 0 && (
              <div
                style={{
                  width: 2,
                  height: 26,
                  backgroundColor: "rgba(255,255,255,0.35)",
                }}
              />
            )}
            <span>{item}</span>
          </div>
        ))}
      </div>

      <div
        style={{
          position: "absolute",
          bottom: 96,
          display: "flex",
          color: "rgba(255,255,255,0.55)",
          fontSize: 30,
          fontWeight: 600,
          letterSpacing: 4,
        }}
      >
        차곡
      </div>
    </div>,
    {
      width: CARD_IMAGE_WIDTH,
      height: CARD_IMAGE_HEIGHT,
      fonts,
      headers: {
        // 본인 카드만 받는 주소라 공유 캐시 금지. 내용(영화 정보)은 잘 안 바뀌어서 브라우저에서만 1시간
        // -> 모양을 바꾸면 client.ts CARD_IMAGE_VERSION을 올려야 바뀐 이미지가 나옴
        "Cache-Control": "private, max-age=3600",
      },
    },
  );
};
