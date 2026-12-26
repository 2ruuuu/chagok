import { z } from "zod";
import { requireEnv } from "@/lib/env";

/**
 * 영화진흥위원회 영화관입장권통합전산망 오픈API (서버에서만 호출, 키 노출 금지)
 * https://www.kobis.or.kr/kobisopenapi/homepg/main/main.do
 * 값이 전부 문자열로 옴 → 쓰는 쪽에서 숫자로 바꿈
 */

const BASE_URL = "https://www.kobis.or.kr/kobisopenapi/webservice/rest";

const DAY = 60 * 60 * 24;

/** 응답을 기다리는 시간. 곁들이는 내용은 짧게 (늦으면 홈 · 영화 상세 전체가 같이 기다려서), 꼭 필요한 조회는 길게 */
const SIDE_TIMEOUT_MS = 4_000;
const MAIN_TIMEOUT_MS = 10_000;

const dailyBoxOfficeSchema = z.object({
  boxOfficeResult: z.object({
    dailyBoxOfficeList: z.array(
      z.object({
        rank: z.string(),
        movieCd: z.string(),
        movieNm: z.string(),
        /** YYYY-MM-DD, 없으면 빈 문자열 */
        openDt: z.string(),
        /** 누적 관객 수 */
        audiAcc: z.string(),
      }),
    ),
  }),
});

const movieInfoSchema = z.object({
  movieInfoResult: z.object({
    movieInfo: z.object({
      movieCd: z.string(),
      movieNm: z.string(),
      movieNmEn: z.string(),
      /** 상영시간(분), 없으면 빈 문자열 */
      showTm: z.string(),
      prdtYear: z.string(),
      openDt: z.string(),
      genres: z.array(z.object({ genreNm: z.string() })),
      nations: z.array(z.object({ nationNm: z.string() })).default([]),
      directors: z.array(z.object({ peopleNm: z.string() })).default([]),
      actors: z.array(z.object({ peopleNm: z.string() })).default([]),
      /** 관람등급 (심의 이력 순서대로, 마지막이 최신) */
      audits: z.array(z.object({ watchGradeNm: z.string() })).default([]),
    }),
  }),
});

const movieListSchema = z.object({
  movieListResult: z.object({
    /** 조건에 맞는 전체 편수 (한 번에 받는 건 LIST_PAGE_SIZE까지) */
    totCnt: z.coerce.number(),
    movieList: z.array(
      z.object({
        movieCd: z.string(),
        movieNm: z.string(),
        movieNmEn: z.string(),
        prdtYear: z.string(),
        /** YYYYMMDD, 없으면 빈 문자열 */
        openDt: z.string(),
      }),
    ),
  }),
});

export type KobisBoxOfficeItem = z.infer<
  typeof dailyBoxOfficeSchema
>["boxOfficeResult"]["dailyBoxOfficeList"][number];
export type KobisMovieListItem = z.infer<
  typeof movieListSchema
>["movieListResult"]["movieList"][number];
export type KobisMovieInfo = z.infer<
  typeof movieInfoSchema
>["movieInfoResult"]["movieInfo"];

/** KOBIS 요청. 실패(연결 · 시간 초과 · 응답 오류 · 형식 다름)는 throw */
const kobisRequest = async <T extends z.ZodType>(
  path: string,
  params: Record<string, string>,
  schema: T,
  revalidate: number,
  timeoutMs = MAIN_TIMEOUT_MS,
): Promise<z.output<T>> => {
  const key = requireEnv(process.env.KOBIS_API_KEY, "KOBIS_API_KEY");
  const url = `${BASE_URL}${path}?${new URLSearchParams({ key, ...params })}`;
  const load = async (init: RequestInit) => {
    const res = await fetch(url, {
      ...init,
      signal: AbortSignal.timeout(timeoutMs),
    });
    if (!res.ok) throw new Error(`[kobis] 응답 실패: ${path} ${res.status}`);
    const json: unknown = await res.json();
    return { json, parsed: schema.safeParse(json) };
  };

  let { json, parsed } = await load({ next: { revalidate } });
  // 키 오류 · 호출 한도 등은 200에 { faultInfo: { message } }로 와서 그대로 캐시됨 -> 캐시 없이 한 번 더
  if (!parsed.success) ({ json, parsed } = await load({ cache: "no-store" }));
  if (!parsed.success) {
    throw new Error(
      `[kobis] 응답 형식이 다름: ${path} ${JSON.stringify(json).slice(0, 300)}`,
    );
  }
  return parsed.data;
};

/** 곁들이는 내용용: 실패해도(키 없음 포함) 홈 전체가 깨지지 않게 null (섹션만 비고 로그 남김) */
const kobisFetch = async <T extends z.ZodType>(
  path: string,
  params: Record<string, string>,
  schema: T,
  revalidate: number,
): Promise<z.output<T> | null> => {
  try {
    return await kobisRequest(
      path,
      params,
      schema,
      revalidate,
      SIDE_TIMEOUT_MS,
    );
  } catch (error) {
    console.error("[kobis] 요청 실패:", path, error);
    return null;
  }
};

/** 일별 박스오피스 1~10위. targetDt는 YYYYMMDD (오늘은 안 됨, 어제까지) */
export const getDailyBoxOffice = async (targetDt: string) => {
  const data = await kobisFetch(
    "/boxoffice/searchDailyBoxOfficeList.json",
    { targetDt },
    dailyBoxOfficeSchema,
    // URL에 날짜가 들어가서 날마다 새로 받음. 같은 날 안에서는 1시간 캐시
    60 * 60,
  );
  return data?.boxOfficeResult.dailyBoxOfficeList ?? [];
};

/** 영화 상세 (장르 · 상영시간 등). 잘 안 바뀌어서 7일 캐시 */
export const getMovieInfo = async (movieCd: string) => {
  const data = await kobisFetch(
    "/movie/searchMovieInfo.json",
    { movieCd },
    movieInfoSchema,
    7 * DAY,
  );
  return data?.movieInfoResult.movieInfo ?? null;
};

/** 티켓 인증 영화 대조용 영화 상세: 요청 실패는 throw ("영화 없음"과 구분) */
export const getMovieInfoOrThrow = async (movieCd: string) => {
  const data = await kobisRequest(
    "/movie/searchMovieInfo.json",
    { movieCd },
    movieInfoSchema,
    7 * DAY,
  );
  return data.movieInfoResult.movieInfo;
};

/** 영화 목록을 한 번에 받는 편수 */
export const LIST_PAGE_SIZE = 100;

/** 개봉 연도 범위. from이 없으면 처음부터 (개봉일이 없는 영화는 빠짐) */
export type OpenYears = { from?: number; to: number };

/**
 * 제목으로 영화 목록 검색 (티켓 인증 영화 대조). 하루 캐시. 결과가 없으면 빈 배열, 요청 실패는 throw.
 * 검색어가 들어간 제목을 전부 찾아서 짧은 제목은 수백 편이 나옴 -> total이 더 크면 일부만 받은 것
 */
export const searchMovieListOrThrow = async (
  movieNm: string,
  { openYears, page = 1 }: { openYears?: OpenYears; page?: number } = {},
) => {
  const data = await kobisRequest(
    "/movie/searchMovieList.json",
    {
      movieNm,
      itemPerPage: String(LIST_PAGE_SIZE),
      curPage: String(page),
      ...(openYears?.from && { openStartDt: String(openYears.from) }),
      ...(openYears && { openEndDt: String(openYears.to) }),
    },
    movieListSchema,
    DAY,
  );
  const { movieList, totCnt } = data.movieListResult;
  return { movies: movieList, total: totCnt };
};
