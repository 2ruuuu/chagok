// 카드 등급 확인용 데모 데이터: 지정한 계정에 상영관(포맷)별 카드 14장 (운영 DB에 바로 들어감)
// 실행: node --env-file=.env.local scripts/seed-tier-demo.mjs
//   다른 계정에 넣으려면 뒤에 이메일: node --env-file=.env.local scripts/seed-tier-demo.mjs other@email.com
// 지우기: scripts/clean-demo.sql (데모 전체) 또는 그 안의 "등급 데모만" 부분
//
// - 노테두리 · 브론즈 · 실버 · 골드 · 다이아 · 레드가 다 나오게 3사 특별관을 골고루 (등급 규칙은 src/lib/cards/tier.ts)
// - 헷갈리기 쉬운 경우도 넣음: 용산 일반관(레드 아님), 월드타워 수퍼 4D(레드 아님), CGV Dolby Atmos(노테두리)
// - 영화: movies 테이블에 이미 있는(포스터 있는) 영화 중 그날 상영했을 만한 것 (개봉일 기준), 외부 API 안 씀
// - 카드: 실제 발급 함수(issue_card)로 만들고, 받은 시각만 관람일 기준으로 되돌림
// - 데모 표시: tickets.extracted = { demo: true, demo_set: "tiers" }
// - 랭킹은 건드리지 않음 (매일 00:00 집계 때 반영)

import { createClient } from "@supabase/supabase-js";

const TARGET_EMAIL = (process.argv[2] ?? "brian0440@naver.com").toLowerCase();
const DEMO_SET = "tiers";

const env = (name) => {
  const value = process.env[name];
  if (!value) {
    console.error(
      `환경 변수 ${name}이 없어요. node --env-file=.env.local 로 실행했는지 확인해 주세요.`,
    );
    process.exit(1);
  }
  return value;
};

const admin = createClient(
  env("NEXT_PUBLIC_SUPABASE_URL"),
  env("SUPABASE_SECRET_KEY"),
  { auth: { persistSession: false, autoRefreshToken: false } },
);

// ───────────── 데모 내용 ─────────────

// 지점은 src/constants/theaters.ts의 표준 이름, 상영관은 티켓에 찍히는 모양대로
const TIER_CARDS = [
  // 레드 (성지)
  {
    expect: "레드 IMAX",
    chain: "cgv",
    theater: "용산아이파크몰",
    screen: "IMAX관",
    daysAgo: 1,
    rating: 5,
    review: "용아맥은 역시 달라요. 화면이 위아래로 꽉 차서 숨이 막혀요.",
    memo: "드디어 용아맥 성공",
  },
  {
    expect: "레드 SUPER PLEX",
    chain: "lotte",
    theater: "월드타워",
    screen: "수퍼플렉스 G",
    daysAgo: 6,
    rating: 5,
    review: "세계에서 제일 큰 스크린이라더니 고개를 돌려야 다 보여요.",
    memo: "맨 뒷줄 가운데가 명당",
  },
  // 다이아 · 골드
  {
    expect: "다이아 IMAX",
    chain: "cgv",
    theater: "왕십리",
    screen: "IMAX관",
    daysAgo: 3,
    rating: 4,
    review: "용아맥은 못 잡았지만 왕아맥도 충분히 좋았어요.",
    memo: null,
  },
  {
    expect: "다이아 DOLBY CINEMA",
    chain: "megabox",
    theater: "코엑스",
    screen: "Dolby Cinema",
    daysAgo: 11,
    rating: 5,
    review:
      "검은색이 진짜 검은색이에요. 어두운 장면이 이렇게 잘 보일 줄 몰랐어요.",
    memo: null,
  },
  {
    expect: "골드 SUPER PLEX",
    chain: "lotte",
    theater: "부산본점",
    screen: "수퍼플렉스",
    daysAgo: 17,
    rating: 4,
    review: "부산 내려간 김에 큰 화면으로 봤어요.",
    memo: "부산 여행 둘째 날",
  },
  {
    expect: "골드 ULTRA 4DX",
    chain: "cgv",
    theater: "영등포타임스퀘어",
    screen: "ULTRA 4DX관",
    daysAgo: 24,
    rating: 4,
    review: "의자도 움직이고 옆 벽까지 화면이라 놀이기구 탄 기분이에요.",
    memo: null,
  },
  // 브론즈 · 실버
  {
    expect: "브론즈 4DX",
    chain: "cgv",
    theater: "왕십리",
    screen: "4DX관",
    daysAgo: 30,
    rating: 4,
    review: "물 뿌리는 장면에서 진짜 깜짝 놀랐어요.",
    memo: null,
  },
  {
    expect: "실버 SCREENX",
    chain: "cgv",
    theater: "영등포타임스퀘어",
    screen: "SCREENX관",
    daysAgo: 41,
    rating: 3,
    review: "양옆 화면은 액션 장면에서만 켜져서 조금 아쉬웠어요.",
    memo: null,
  },
  {
    expect: "브론즈 MX4D",
    chain: "megabox",
    theater: "코엑스",
    screen: "MX4D",
    daysAgo: 52,
    rating: 4,
    review: "효과가 생각보다 많아서 영화에 더 빠져들었어요.",
    memo: "친구랑 처음 해본 4D",
  },
  {
    expect: "브론즈 SUPER 4D (월드타워지만 레드 아님)",
    chain: "lotte",
    theater: "월드타워",
    screen: "수퍼 4D",
    daysAgo: 67,
    rating: 3,
    review: "흔들림이 세서 팝콘을 반은 쏟았어요.",
    memo: null,
  },
  {
    expect: "실버 LED",
    chain: "lotte",
    theater: "월드타워",
    screen: "수퍼LED",
    daysAgo: 88,
    rating: 4,
    review: "화면이 엄청 쨍해요. 밝은 장면은 눈이 부실 정도예요.",
    memo: null,
  },
  {
    expect: "실버 DOLBY VISION",
    chain: "megabox",
    theater: "상암월드컵경기장",
    screen: "돌비 비전+애트모스",
    daysAgo: 110,
    rating: 4,
    review: "소리가 머리 위에서도 들려요.",
    memo: null,
  },
  // 노테두리 (헷갈리기 쉬운 경우)
  {
    expect: "노테두리 2D (용산이지만 일반관)",
    chain: "cgv",
    theater: "용산아이파크몰",
    screen: "5관",
    daysAgo: 8,
    rating: 4,
    review: "용아맥 표를 못 구해서 일반관으로 봤어요. 그래도 재밌었어요.",
    memo: null,
  },
  {
    expect: "노테두리 DOLBY ATMOS (CGV 음향관)",
    chain: "cgv",
    theater: "영등포타임스퀘어",
    screen: "Dolby Atmos관",
    daysAgo: 14,
    rating: 4,
    review: "사운드가 좋아서 음악 장면이 특히 좋았어요.",
    memo: null,
  },
];

const SHOWTIMES = ["10:30", "13:20", "15:50", "18:40", "19:30"];

// ───────────── 도구 ─────────────

const DAY_MS = 24 * 60 * 60 * 1000;
const KST_OFFSET_MS = 9 * 60 * 60 * 1000;

/** 오늘 00:00 (KST) */
const TODAY = (() => {
  const kst = new Date(Date.now() + KST_OFFSET_MS);
  return new Date(
    Date.UTC(kst.getUTCFullYear(), kst.getUTCMonth(), kst.getUTCDate()) -
      KST_OFFSET_MS,
  );
})();

/** daysAgo일 전 00:00 (KST) */
const dayStart = (daysAgo) => new Date(TODAY.getTime() - daysAgo * DAY_MS);

/** daysAgo일 전 HH:mm (KST) */
const at = (daysAgo, time) => {
  const [hour, minute] = time.split(":").map(Number);
  return new Date(dayStart(daysAgo).getTime() + (hour * 60 + minute) * 60_000);
};

/** daysAgo일 전 KST 날짜 YYYY-MM-DD (movies.released_on과 비교) */
const kstDate = (daysAgo) =>
  new Date(dayStart(daysAgo).getTime() + KST_OFFSET_MS)
    .toISOString()
    .slice(0, 10);

const randInt = (min, max) => min + Math.floor(Math.random() * (max - min + 1));
const pick = (list) => list[randInt(0, list.length - 1)];

const must = async (request) => {
  const { data, error } = await request;
  if (error) throw error;
  return data;
};

// 좌석 지문(체인 + 극장 + 상영일시 + 좌석)이 겹치면 다음 좌석으로
let seatIndex = 0;
const nextSeat = () => {
  const rows = "DEFGHIJK";
  const seat = `${rows[Math.floor(seatIndex / 18) % rows.length]}${(seatIndex % 18) + 3}`;
  seatIndex += 1;
  return seat;
};

const findUserId = async (email) => {
  for (let page = 1; ; page += 1) {
    const { data, error } = await admin.auth.admin.listUsers({
      page,
      perPage: 1000,
    });
    if (error) throw error;
    const user = data.users.find((u) => u.email?.toLowerCase() === email);
    if (user) return user.id;
    if (data.users.length < 1000) return null;
  }
};

/**
 * 그날 상영했을 만한 영화: 개봉 후 45일 안 -> 120일 안 -> 그 전에 개봉한 아무 영화
 * 이 계정이 아직 카드로 안 가진 영화 · 이번에 안 쓴 영화부터
 */
const chooseMovie = (movies, daysAgo, avoid) => {
  const day = kstDate(daysAgo);
  const within = (limitDays) =>
    movies.filter(
      (movie) =>
        movie.released_on <= day &&
        movie.released_on >= kstDate(daysAgo + limitDays),
    );
  for (const candidates of [within(45), within(120), within(10_000)]) {
    const fresh = candidates.filter((movie) => !avoid.has(movie.id));
    if (fresh.length) return pick(fresh);
  }
  for (const candidates of [within(45), within(120), within(10_000)]) {
    if (candidates.length) return pick(candidates);
  }
  return null;
};

// ───────────── 카드 ─────────────

/** 티켓(verified) -> issue_card -> 받은 시각 되돌리기 */
const createCard = async (userId, movie, card) => {
  const screenedAt = at(card.daysAgo, pick(SHOWTIMES));
  const receivedAt = new Date(
    screenedAt.getTime() + randInt(150, 190) * 60_000,
  ).toISOString();

  for (let attempt = 0; attempt < 5; attempt += 1) {
    const seat = nextSeat();
    const { data: ticket, error } = await admin
      .from("tickets")
      .insert({
        user_id: userId,
        status: "verified",
        chain: card.chain,
        theater: card.theater,
        screen: card.screen,
        screened_at: screenedAt.toISOString(),
        seats: [seat],
        seat,
        movie_title: movie.title,
        movie_id: movie.id,
        extracted: { demo: true, demo_set: DEMO_SET },
        created_at: receivedAt,
        verified_at: receivedAt,
      })
      .select("id")
      .single();
    if (error?.code === "23505") continue;
    if (error) throw error;

    const [issued] = await must(
      admin.rpc("issue_card", {
        p_ticket_id: ticket.id,
        p_user_id: userId,
        p_seat: seat,
        p_rating: card.rating,
        p_review: card.review,
        p_memo: card.memo,
      }),
    );
    await must(
      admin
        .from("cards")
        .update({ created_at: receivedAt })
        .eq("id", issued.card_id),
    );
    await must(
      admin
        .from("reviews")
        .update({ created_at: receivedAt, updated_at: receivedAt })
        .eq("ticket_id", ticket.id),
    );
    return issued.certificate_id;
  }
  throw new Error("좌석 지문이 계속 겹쳐요");
};

// ───────────── 실행 ─────────────

const main = async () => {
  console.log(`대상 계정: ${TARGET_EMAIL}`);

  const userId = await findUserId(TARGET_EMAIL);
  if (!userId) throw new Error("이 이메일로 가입한 계정이 없어요.");

  const { count, error: countError } = await admin
    .from("tickets")
    .select("id", { count: "exact", head: true })
    .eq("user_id", userId)
    .eq("extracted->>demo_set", DEMO_SET);
  if (countError) throw countError;
  if (count) {
    throw new Error(
      `이미 등급 데모 데이터가 있어요 (티켓 ${count}장). scripts/clean-demo.sql의 "등급 데모만" 부분으로 지운 뒤 다시 실행해 주세요.`,
    );
  }

  const movies = await must(
    admin
      .from("movies")
      .select("id, title, released_on")
      .not("poster_url", "is", null)
      .not("released_on", "is", null),
  );
  if (!movies.length) {
    throw new Error(
      "포스터 있는 영화가 movies에 없어요. seed-demo.mjs를 먼저 돌려 주세요.",
    );
  }

  const owned = await must(
    admin.from("cards").select("movie_id").eq("user_id", userId),
  );
  const avoid = new Set(owned.map((row) => row.movie_id));

  let made = 0;
  for (const card of TIER_CARDS) {
    const movie = chooseMovie(movies, card.daysAgo, avoid);
    if (!movie) {
      console.warn(`  ${card.expect}: 쓸 수 있는 영화가 없어 건너뜀`);
      continue;
    }
    avoid.add(movie.id);
    const certificateId = await createCard(userId, movie, card);
    made += 1;
    console.log(
      `  ${certificateId} ${card.expect.padEnd(16)} ${card.chain} ${card.theater} ${card.screen} - ${movie.title}`,
    );
  }

  console.log(
    `\n완료! 카드 ${made}장을 넣었어요. 홈 · 컬렉션에서 확인해 보세요 (랭킹은 다음 00:00 집계 때 반영).`,
  );
};

main().catch((error) => {
  console.error("\n실패:", error.message ?? error);
  console.error(
    '중간까지 들어간 데이터는 scripts/clean-demo.sql의 "등급 데모만" 부분으로 지운 뒤 다시 실행해 주세요.',
  );
  process.exit(1);
});
