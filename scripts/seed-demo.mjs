// 시연용 데모 데이터: 지정한 계정에 카드 10장 + 랭킹을 채울 데모 유저 15명 (운영 DB에 바로 들어감)
// 실행: node --env-file=.env.local scripts/seed-demo.mjs
//   다른 계정에 넣으려면 뒤에 이메일: node --env-file=.env.local scripts/seed-demo.mjs other@email.com
// 지우기: scripts/clean-demo.sql 을 Supabase SQL Editor에서 실행 (데이터만 지우는 일회성 SQL)
//
// - 영화: KOBIS 일별 박스오피스에서 그날 실제 상영작을 고름 (관람일 · 영화가 맞게)
// - 포스터 · 감독 · 출연: TMDB (src/lib/ticket/movie.ts와 같은 방식), 포스터 없는 영화는 건너뜀
// - 카드: 실제 발급 함수(issue_card)로 만들고, 받은 시각만 관람일 기준으로 되돌림
// - 데모 표시: tickets.extracted.demo = true, 데모 유저 user_metadata.chagok_demo = true
// - 랭킹: refresh_rankings 후 "어제 집계했다면"의 순위를 prev_rank로 넣어 ▲▼ · NEW가 보이게

import { randomUUID } from "node:crypto";
import { createClient } from "@supabase/supabase-js";

const TARGET_EMAIL = (process.argv[2] ?? "brian0440@naver.com").toLowerCase();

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

const SUPABASE_URL = env("NEXT_PUBLIC_SUPABASE_URL");
const PUBLISHABLE_KEY = env("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY");
const SECRET_KEY = env("SUPABASE_SECRET_KEY");
const KOBIS_API_KEY = env("KOBIS_API_KEY");
const TMDB_ACCESS_TOKEN = env("TMDB_ACCESS_TOKEN");

const AUTH_OPTIONS = {
  auth: { persistSession: false, autoRefreshToken: false },
};
const admin = createClient(SUPABASE_URL, SECRET_KEY, AUTH_OPTIONS);
const anon = createClient(SUPABASE_URL, PUBLISHABLE_KEY, AUTH_OPTIONS);

// ───────────── 데모 내용 ─────────────

// 내 카드 10장: 며칠 전에 봤는지. 홈 최근 6개월 막대 · 컬렉션 2025 연도 탭이 다 보이게 흩어 둠
const MY_CARDS = [
  {
    daysAgo: 2,
    rating: 5,
    review: "엔딩 크레딧이 다 올라갈 때까지 자리에서 못 일어났어요.",
    memo: "퇴근하고 바로 달려가서 본 영화",
  },
  {
    daysAgo: 9,
    rating: 4,
    review: "기대 안 하고 봤는데 생각보다 훨씬 좋았어요.",
    memo: null,
  },
  {
    daysAgo: 20,
    rating: 5,
    review: "큰 화면으로 본 보람이 있었어요. 사운드가 압도적이에요.",
    memo: "올해 본 영화 중에 제일 좋았다",
  },
  {
    daysAgo: 38,
    rating: 3,
    review: "중반이 조금 늘어지지만 마지막 30분은 좋았어요.",
    memo: null,
  },
  {
    daysAgo: 64,
    rating: 4,
    review: "배우들 연기가 정말 좋았어요. 한 번 더 보고 싶어요.",
    memo: "친구랑 조조로",
  },
  {
    daysAgo: 95,
    rating: 5,
    review: "음악이 계속 귀에 맴돌아요. OST 바로 찾아 들었어요.",
    memo: null,
  },
  {
    daysAgo: 130,
    rating: 4,
    review: "가볍게 보기 좋은 영화예요. 팝콘이랑 잘 어울려요.",
    memo: "비 오는 주말 오후",
  },
  {
    daysAgo: 165,
    rating: 4,
    review: "장면 하나하나가 그림 같았어요.",
    memo: null,
  },
  {
    daysAgo: 300,
    rating: 5,
    review: "보고 나서 한참 동안 여운이 남았어요.",
    memo: "새해 첫 영화",
  },
  {
    daysAgo: 360,
    rating: 3,
    review: "호불호는 갈릴 것 같지만 저는 재밌게 봤어요.",
    memo: null,
  },
];

// 랭킹용 데모 유저. recent: 그중 어제 받은 카드 수 (어제 기준 순위와 달라져 ▲▼ · NEW가 생김)
const DEMO_USERS = [
  { nickname: "시네필", cards: 23, recent: 0 },
  { nickname: "팝콘러버", cards: 18, recent: 5 },
  { nickname: "심야영화", cards: 15, recent: 0 },
  { nickname: "영화덕후", cards: 13, recent: 0 },
  { nickname: "주말관객", cards: 11, recent: 3 },
  { nickname: "엔딩크레딧", cards: 9, recent: 0 },
  { nickname: "조조할인", cards: 8, recent: 0 },
  { nickname: "IMAX요정", cards: 7, recent: 2 },
  { nickname: "무비로그", cards: 6, recent: 0 },
  { nickname: "스크린속으로", cards: 5, recent: 0 },
  { nickname: "필름일기", cards: 4, recent: 0 },
  { nickname: "관람왕", cards: 3, recent: 1 },
  { nickname: "첫관람", cards: 2, recent: 2 },
  { nickname: "영화한편", cards: 1, recent: 0 },
  { nickname: "극장나들이", cards: 1, recent: 0 },
];

// 데모 유저 카드 관람일 (그날 박스오피스 1~3위 중에서)
const POOL_DAYS_AGO = [
  ...MY_CARDS.map((card) => card.daysAgo),
  15,
  30,
  50,
  80,
  110,
  145,
  200,
  250,
];
// 어제 받은 카드는 그저께 박스오피스 영화로 (어제 박스오피스는 아직 없을 수 있음)
const RECENT_POOL_DAY = 2;

const DEMO_REVIEWS = [
  "몰입감이 대단했어요.",
  "두 시간이 금방 지나갔어요.",
  "영상미가 정말 좋았어요.",
  "스토리가 탄탄해요.",
  "같이 본 친구도 만족했어요.",
  "다음 편이 기다려져요.",
  "기대보다 아쉬웠지만 볼만했어요.",
  "배우들 연기가 좋았어요.",
];

// 표준 지점 이름 (src/constants/theaters.ts에 있고 문 닫지 않은 곳)
const VENUES = [
  {
    chain: "cgv",
    theater: "용산아이파크몰",
    screens: ["IMAX관", "4DX관", "SCREENX관", "5관"],
  },
  { chain: "cgv", theater: "영등포타임스퀘어", screens: ["SCREENX관", "3관"] },
  { chain: "cgv", theater: "강남", screens: ["2관", "4관"] },
  { chain: "cgv", theater: "홍대", screens: ["1관", "3관"] },
  {
    chain: "megabox",
    theater: "코엑스",
    screens: ["Dolby Cinema", "MX4D", "3관"],
  },
  { chain: "megabox", theater: "강남", screens: ["1관", "5관"] },
  {
    chain: "lotte",
    theater: "월드타워",
    screens: ["SUPER PLEX", "SUPER 4D", "7관"],
  },
  { chain: "lotte", theater: "홍대입구", screens: ["2관"] },
];

// 받은 시각 = 상영 시작 + 2시간 30분~3시간 10분 -> 19:30 상영도 그날 안에 받음 (랭킹은 오늘 00:00 전만 셈)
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

/** KST 날짜 YYYYMMDD */
const kstYmd = (date) =>
  new Date(date.getTime() + KST_OFFSET_MS)
    .toISOString()
    .slice(0, 10)
    .replaceAll("-", "");

const randInt = (min, max) => min + Math.floor(Math.random() * (max - min + 1));
const pick = (list) => list[randInt(0, list.length - 1)];
const shuffle = (list) => list.toSorted(() => Math.random() - 0.5);

const must = async (request) => {
  const { data, error } = await request;
  if (error) throw error;
  return data;
};

// 데모 티켓끼리 지문(체인 + 극장 + 상영일시 + 좌석)이 안 겹치게 좌석을 차례로 씀
let seatIndex = 0;
const nextSeat = () => {
  const rows = "ABCDEFGHIJKLM";
  const seat = `${rows[Math.floor(seatIndex / 20) % rows.length]}${(seatIndex % 20) + 1}`;
  seatIndex += 1;
  return seat;
};

// ───────────── KOBIS · TMDB ─────────────

const kobis = async (path, params) => {
  const query = new URLSearchParams({ key: KOBIS_API_KEY, ...params });
  const res = await fetch(
    `https://www.kobis.or.kr/kobisopenapi/webservice/rest${path}?${query}`,
  );
  if (!res.ok) throw new Error(`KOBIS ${path} 응답 ${res.status}`);
  return res.json();
};

const tmdb = async (path, params = {}) => {
  const query = new URLSearchParams({ language: "ko-KR", ...params });
  const res = await fetch(`https://api.themoviedb.org/3${path}?${query}`, {
    headers: { Authorization: `Bearer ${TMDB_ACCESS_TOKEN}` },
  });
  return res.ok ? res.json() : null;
};

/** daysAgo일 전 박스오피스 1~10위 */
const boxOffice = async (daysAgo) => {
  const json = await kobis("/boxoffice/searchDailyBoxOfficeList.json", {
    targetDt: kstYmd(dayStart(daysAgo)),
  });
  const list = json.boxOfficeResult?.dailyBoxOfficeList;
  if (!list) {
    throw new Error(
      `KOBIS 박스오피스 응답이 이상해요: ${JSON.stringify(json).slice(0, 200)}`,
    );
  }
  return list;
};

const searchTmdb = async (title, year) => {
  const data = await tmdb("/search/movie", {
    query: title,
    region: "KR",
    ...(year ? { year } : {}),
  });
  return data?.results?.find((movie) => movie.poster_path) ?? null;
};

/** movies 행 만들기 (이미 포스터까지 있으면 그대로 씀). 포스터 못 찾으면 null */
const loadMovie = async (movieCd) => {
  const existing = await must(
    admin
      .from("movies")
      .select("id, title, poster_url")
      .eq("kobis_code", movieCd)
      .maybeSingle(),
  );
  if (existing?.poster_url) return { id: existing.id, title: existing.title };

  const json = await kobis("/movie/searchMovieInfo.json", { movieCd });
  const info = json.movieInfoResult?.movieInfo;
  if (!info) return null;

  const openDate = /^\d{8}$/.test(info.openDt)
    ? `${info.openDt.slice(0, 4)}-${info.openDt.slice(4, 6)}-${info.openDt.slice(6, 8)}`
    : null;
  const year = openDate?.slice(0, 4);
  const found =
    (await searchTmdb(info.movieNm, year)) ??
    (info.movieNmEn ? await searchTmdb(info.movieNmEn, year) : null);
  if (!found) return null;

  const credits = await tmdb(`/movie/${found.id}/credits`);
  const directors =
    credits?.crew
      ?.filter((person) => person.job === "Director")
      .map((person) => person.name) ?? [];
  const cast = credits?.cast
    ? credits.cast.toSorted((a, b) => a.order - b.order).map((p) => p.name)
    : [];
  const runtime = Number(info.showTm);

  const row = await must(
    admin
      .from("movies")
      .upsert(
        {
          kobis_code: info.movieCd,
          tmdb_id: found.id,
          title: info.movieNm,
          original_title:
            info.movieNmEn || found.original_title || info.movieNm,
          poster_url: `https://image.tmdb.org/t/p/w342${found.poster_path}`,
          production_year: info.prdtYear,
          runtime: Number.isFinite(runtime) && runtime > 0 ? runtime : null,
          director: directors[0] ?? info.directors?.[0]?.peopleNm ?? "",
          cast_members: (cast.length
            ? cast
            : (info.actors ?? []).map((actor) => actor.peopleNm)
          ).slice(0, 3),
          grade: info.audits?.at(-1)?.watchGradeNm ?? "",
          released_on: openDate,
          country: info.nations?.[0]?.nationNm ?? "",
          genres: (info.genres ?? []).map((genre) => genre.genreNm),
          updated_at: new Date().toISOString(),
        },
        { onConflict: "kobis_code" },
      )
      .select("id, title")
      .single(),
  );
  return { id: row.id, title: row.title };
};

const movieCache = new Map();
const resolveMovie = async (movieCd) => {
  if (!movieCache.has(movieCd)) {
    movieCache.set(
      movieCd,
      await loadMovie(movieCd).catch((error) => {
        console.warn(`  영화 ${movieCd} 건너뜀:`, error.message ?? error);
        return null;
      }),
    );
  }
  return movieCache.get(movieCd);
};

// ───────────── 카드 · 유저 ─────────────

/** 티켓(verified) -> issue_card -> 받은 시각 되돌리기 */
const createCard = async ({ userId, movie, daysAgo, rating, review, memo }) => {
  const venue = pick(VENUES);
  const screenedAt = at(daysAgo, pick(SHOWTIMES));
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
        chain: venue.chain,
        theater: venue.theater,
        screen: pick(venue.screens),
        screened_at: screenedAt.toISOString(),
        seats: [seat],
        seat,
        movie_title: movie.title,
        movie_id: movie.id,
        extracted: { demo: true },
        created_at: receivedAt,
        verified_at: receivedAt,
      })
      .select("id")
      .single();
    // 다른 사람 티켓과 지문이 겹침 -> 다음 좌석으로
    if (error?.code === "23505") continue;
    if (error) throw error;

    const [issued] = await must(
      admin.rpc("issue_card", {
        p_ticket_id: ticket.id,
        p_user_id: userId,
        p_seat: seat,
        p_rating: rating,
        p_review: review,
        p_memo: memo,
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

/** 데모 유저: 관리자 API로 만들고, 본인으로 로그인해 닉네임 · 약관 동의 (가입 완료 상태) */
const createDemoUser = async (nickname) => {
  const email = `chagok.demo.${randomUUID().slice(0, 8)}@example.com`;
  const password = `${randomUUID()}Aa1!`;
  const { data, error } = await admin.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
    user_metadata: { chagok_demo: true },
  });
  if (error) throw error;
  const userId = data.user.id;

  const client = createClient(SUPABASE_URL, PUBLISHABLE_KEY, AUTH_OPTIONS);
  await must(client.auth.signInWithPassword({ email, password }));

  // 닉네임이 다른 사람과 겹치면(23505) 숫자를 붙여 다시
  let name = nickname;
  for (let attempt = 0; attempt < 5; attempt += 1) {
    const { error: nicknameError } = await client
      .from("profiles")
      .update({ nickname: name })
      .eq("id", userId);
    if (!nicknameError) break;
    if (nicknameError.code !== "23505") throw nicknameError;
    name = `${nickname}${randInt(2, 99)}`;
  }
  await must(client.rpc("record_signup_agreements", { p_marketing: false }));
  await client.auth.signOut();
  return { userId, nickname: name };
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

// ───────────── 랭킹 ─────────────

/** 지금 집계 + "어제 00:00 기준이었다면"의 순위를 prev_rank로 (순위 변화 표시용) */
const refreshRankings = async () => {
  await must(admin.rpc("refresh_rankings"));
  const run = await must(
    admin.from("ranking_runs").select("counted_until").single(),
  );
  const prevUntil = new Date(
    new Date(run.counted_until).getTime() - DAY_MS,
  ).toISOString();
  const ranked = await must(admin.from("rankings").select("user_id"));
  const oldCards = await must(
    admin
      .from("cards")
      .select("user_id")
      .in(
        "user_id",
        ranked.map((row) => row.user_id),
      )
      .lt("created_at", prevUntil),
  );

  const counts = new Map();
  for (const card of oldCards) {
    counts.set(card.user_id, (counts.get(card.user_id) ?? 0) + 1);
  }
  const prevRank = (userId) => {
    const count = counts.get(userId);
    if (!count) return null;
    return 1 + [...counts.values()].filter((value) => value > count).length;
  };

  for (const row of ranked) {
    await must(
      admin
        .from("rankings")
        .update({ prev_rank: prevRank(row.user_id) })
        .eq("user_id", row.user_id),
    );
  }
  await must(
    admin
      .from("ranking_runs")
      .update({ prev_counted_until: prevUntil })
      .eq("id", true),
  );
};

// ───────────── 실행 ─────────────

const main = async () => {
  console.log(`대상 계정: ${TARGET_EMAIL}`);

  const targetId = await findUserId(TARGET_EMAIL);
  if (!targetId) throw new Error("이 이메일로 가입한 계정이 없어요.");
  const registered = await must(
    anon.rpc("is_email_registered", { p_email: TARGET_EMAIL }),
  );
  if (!registered) {
    throw new Error("가입(닉네임 설정)이 끝나지 않은 계정이에요.");
  }

  const { count, error: countError } = await admin
    .from("tickets")
    .select("id", { count: "exact", head: true })
    .eq("extracted->>demo", "true");
  if (countError) throw countError;
  if (count) {
    throw new Error(
      `이미 데모 데이터가 있어요 (티켓 ${count}장). scripts/clean-demo.sql로 지운 뒤 다시 실행해 주세요.`,
    );
  }

  console.log("1/4 박스오피스 · 영화 정보 불러오는 중...");
  const pools = new Map();
  for (const daysAgo of new Set([...POOL_DAYS_AGO, RECENT_POOL_DAY])) {
    pools.set(daysAgo, await boxOffice(daysAgo));
  }

  // 날짜별 1~3위 중 포스터까지 찾은 영화 (데모 유저용)
  const topMovies = new Map();
  for (const [daysAgo, list] of pools) {
    const movies = [];
    for (const item of list.slice(0, 3)) {
      const movie = await resolveMovie(item.movieCd);
      if (movie) movies.push(movie);
    }
    topMovies.set(daysAgo, movies);
  }

  console.log("2/4 내 카드 만드는 중...");
  const usedByMe = new Set();
  let myCount = 0;
  for (const card of MY_CARDS) {
    let movie = null;
    for (const item of pools.get(card.daysAgo)) {
      if (usedByMe.has(item.movieCd)) continue;
      movie = await resolveMovie(item.movieCd);
      if (movie) {
        usedByMe.add(item.movieCd);
        break;
      }
    }
    if (!movie) {
      console.warn(`  ${card.daysAgo}일 전: 쓸 수 있는 영화가 없어 건너뜀`);
      continue;
    }
    const certificateId = await createCard({
      userId: targetId,
      movie,
      ...card,
    });
    myCount += 1;
    console.log(`  ${certificateId} ${movie.title}`);
  }

  console.log("3/4 랭킹용 데모 유저 만드는 중...");
  const oldDays = POOL_DAYS_AGO.filter(
    (daysAgo) => topMovies.get(daysAgo).length,
  );
  for (const demo of DEMO_USERS) {
    const { userId, nickname } = await createDemoUser(demo.nickname);
    const used = new Set();
    for (let i = 0; i < demo.cards; i += 1) {
      const isRecent = i < demo.recent;
      const poolDay = isRecent ? RECENT_POOL_DAY : pick(oldDays);
      const candidates = topMovies.get(poolDay);
      if (!candidates.length) continue;
      // 같은 영화는 되도록 한 번만 (후보가 다 떨어지면 다시 봄)
      const movie =
        shuffle(candidates).find((m) => !used.has(m.id)) ?? pick(candidates);
      used.add(movie.id);
      await createCard({
        userId,
        movie,
        daysAgo: isRecent ? 1 : poolDay,
        rating: randInt(3, 5),
        review: pick(DEMO_REVIEWS),
        memo: null,
      });
    }
    console.log(`  ${nickname} ${demo.cards}장`);
  }

  console.log("4/4 랭킹 집계 중...");
  await refreshRankings();

  const top = await must(
    admin
      .from("rankings")
      .select("user_id, rank, card_count, nickname, prev_rank")
      .order("rank")
      .order("reached_at"),
  );
  console.log("\n완료! 지금 랭킹:");
  for (const row of top) {
    const change =
      row.prev_rank === null
        ? "NEW"
        : row.prev_rank === row.rank
          ? "-"
          : row.prev_rank > row.rank
            ? `▲${row.prev_rank - row.rank}`
            : `▼${row.rank - row.prev_rank}`;
    const me = row.user_id === targetId ? "  <- 대상 계정" : "";
    console.log(
      `  ${row.rank}위 ${row.nickname} ${row.card_count}장 ${change}${me}`,
    );
  }
  console.log(`\n대상 계정에 카드 ${myCount}장을 넣었어요.`);
};

main().catch((error) => {
  console.error("\n실패:", error.message ?? error);
  console.error(
    "중간까지 들어간 데이터는 scripts/clean-demo.sql로 지운 뒤 다시 실행해 주세요.",
  );
  process.exit(1);
});
