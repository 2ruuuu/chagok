import { beforeEach, describe, expect, it, vi } from "vitest";
import { findMovie, stripFormatLabels } from "./movie";

/** 가짜 KOBIS 영화. 실제 API를 부르지 않음 */
type FakeMovie = { code: string; title: string; en?: string; openDt: string };

const HOPE: FakeMovie = {
  code: "1",
  title: "호프",
  en: "HOPE",
  openDt: "20260715",
};

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status });

/** KOBIS 영화 목록 검색 응답 (total: 잘리기 전 전체 편수) */
const kobisList = (movies: FakeMovie[], total = movies.length) =>
  json({
    movieListResult: {
      totCnt: total,
      movieList: movies.map((movie) => ({
        movieCd: movie.code,
        movieNm: movie.title,
        movieNmEn: movie.en ?? "",
        prdtYear: movie.openDt.slice(0, 4),
        openDt: movie.openDt,
      })),
    },
  });

const FAULT = { faultInfo: { message: "호출 한도 초과", errorCode: "320011" } };

/** 요청 종류별 응답. 테스트에서 필요한 것만 바꿔 끼움 */
const mockApis = (
  movies: FakeMovie[],
  overrides: {
    kobisList?: () => Response | Promise<Response>;
    kobisInfo?: () => Response;
    tmdbSearch?: () => Response;
    tmdbCredits?: () => Response;
  } = {},
) => {
  const fetchMock = vi.fn(async (input: string) => {
    const url = new URL(input);

    if (url.pathname.endsWith("/searchMovieList.json")) {
      if (overrides.kobisList) return overrides.kobisList();
      // KOBIS처럼 검색어가 들어간 제목을 전부 찾아 한 쪽씩 돌려줌. 개봉 연도를 주면 개봉일이 없는 영화는 빠짐
      const { searchParams } = url;
      const query = searchParams.get("movieNm") ?? "";
      const from = searchParams.get("openStartDt");
      const to = searchParams.get("openEndDt");
      const size = Number(searchParams.get("itemPerPage"));
      const start = (Number(searchParams.get("curPage")) - 1) * size;
      const found = movies.filter(({ title, en, openDt }) => {
        const year = openDt.slice(0, 4);
        return (
          (title.includes(query) || en?.includes(query.toUpperCase())) &&
          (!from || year >= from) &&
          (!to || (year !== "" && year <= to))
        );
      });
      return kobisList(found.slice(start, start + size), found.length);
    }

    if (url.pathname.endsWith("/searchMovieInfo.json")) {
      if (overrides.kobisInfo) return overrides.kobisInfo();
      const movie = movies.find(
        ({ code }) => code === url.searchParams.get("movieCd"),
      );
      return json({
        movieInfoResult: {
          movieInfo: {
            movieCd: movie?.code,
            movieNm: movie?.title,
            movieNmEn: movie?.en ?? "",
            showTm: "120",
            prdtYear: "2025",
            openDt: movie?.openDt,
            genres: [{ genreNm: "드라마" }],
            nations: [{ nationNm: "한국" }],
            directors: [{ peopleNm: "KOBIS 감독" }],
            actors: [{ peopleNm: "KOBIS 배우" }],
            audits: [
              { watchGradeNm: "12세이상관람가" },
              { watchGradeNm: "15세이상관람가" },
            ],
          },
        },
      });
    }

    if (url.pathname.endsWith("/search/movie")) {
      return (
        overrides.tmdbSearch?.() ??
        json({
          results: [
            {
              id: 77,
              title: "호프",
              original_title: "호프",
              poster_path: "/hope.jpg",
            },
          ],
        })
      );
    }

    if (url.pathname.endsWith("/credits")) {
      return (
        overrides.tmdbCredits?.() ??
        json({
          cast: [4, 2, 1, 3].map((order) => ({ name: `배우${order}`, order })),
          crew: [
            { name: "촬영", job: "Director of Photography" },
            { name: "감독", job: "Director" },
          ],
        })
      );
    }

    throw new Error(`예상 못 한 요청: ${url.pathname}`);
  });
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
};

beforeEach(() => {
  vi.stubEnv("KOBIS_API_KEY", "test");
  vi.stubEnv("TMDB_ACCESS_TOKEN", "test");
});

describe("stripFormatLabels", () => {
  it.each([
    ["호프(디지털)", "호프"],
    ["미녀와 야수(2D자막)", "미녀와 야수"],
    ["[IMAX] 호프 (자막)", "호프"],
    ["호프(IMAX LASER 2D, 자막)", "호프"],
    ["[025] 반짝이는 박수 소리", "반짝이는 박수 소리"],
    ["[F] 큐어", "큐어"],
    ["[무대인사] 1승", "1승"],
    ["스턴트맨(CGV회원시사)", "스턴트맨"],
    ["트랜짓(2DGV시사회)", "트랜짓"],
    ["인생은 아름다워(2DDolby Atmos초청시사회)", "인생은 아름다워"],
    ["슈퍼배드 4(SCREENX 2D,미리보기 시사)", "슈퍼배드 4"],
    ["괴인(경기인디시네마 PICK)", "괴인"],
    ["애니열전 늑대아이", "늑대아이"],
    ["조커-디지털(자막)", "조커"],
    ["Thor: The Dark World_4DX 3D", "Thor: The Dark World"],
  ])("%s -> %s", (raw, expected) => {
    expect(stripFormatLabels(raw)).toBe(expected);
  });

  it.each([
    ["제목의 일부인 괄호", "버드맨(예기치 못한 무지의 미덕)"],
    ["상영 표기와 다른 말이 섞인 괄호", "호프(디지털 리마스터링 감독판)"],
    ["괄호 밖의 표기", "4DX 이야기"],
    ["하이픈 뒤가 부제", "탑건-매버릭"],
    ["괄호 안이 시사회만은 아님", "호프(시사회의 밤)"],
    ["떼면 아무것도 안 남음", "(디지털)"],
  ])("그대로 둠: %s", (_, title) => {
    expect(stripFormatLabels(title)).toBe(title);
  });
});

describe("findMovie: 제목 대조", () => {
  it("KOBIS · TMDB 값을 합쳐 돌려줌", async () => {
    mockApis([HOPE]);
    expect(await findMovie("호프", "2026-07-20")).toEqual({
      kobisCode: "1",
      tmdbId: 77,
      title: "호프",
      originalTitle: "HOPE",
      poster: "https://image.tmdb.org/t/p/w342/hope.jpg",
      productionYear: "2025",
      runtime: 120,
      director: "감독",
      cast: ["배우1", "배우2", "배우3"],
      grade: "15세이상관람가",
      releasedAt: "2026-07-15",
      country: "한국",
      genres: ["드라마"],
    });
  });

  it("상영 표기가 붙은 티켓도 찾음", async () => {
    mockApis([HOPE]);
    expect((await findMovie("호프(디지털)", "2026-07-20"))?.kobisCode).toBe(
      "1",
    );
  });

  it("영문 제목으로 적힌 티켓도 찾음", async () => {
    mockApis([HOPE]);
    expect((await findMovie("Hope", "2026-07-20"))?.kobisCode).toBe("1");
  });

  it.each([
    ["달짝지근해-7510", "달짝지근해: 7510"],
    ["탑건-매버릭(IMAX 2D)", "탑건: 매버릭"],
    ["명탐정 코난-할로윈의 신부(자막)", "명탐정 코난: 할로윈의 신부"],
  ])("기호가 달라도 같은 제목으로 봄: %s", async (raw, title) => {
    mockApis([{ code: "2", title, openDt: "20230815" }]);
    expect((await findMovie(raw, "2023-08-20"))?.kobisCode).toBe("2");
  });

  it("조각으로 넓게 찾아도 전체 제목이 다르면 붙이지 않음", async () => {
    mockApis([{ code: "3", title: "탑건: 다른 이야기", openDt: "20230815" }]);
    expect(await findMovie("탑건-매버릭", "2023-08-20")).toBeNull();
    mockApis([{ code: "4", title: "매버릭", openDt: "20230815" }]);
    expect(await findMovie("탑건-매버릭", "2023-08-20")).toBeNull();
  });

  it("일부만 같은 제목에는 붙이지 않음", async () => {
    mockApis([{ code: "3", title: "호프 2", openDt: "20260715" }]);
    expect(await findMovie("호프", "2026-07-20")).toBeNull();
  });

  it("없는 제목(오독)은 null", async () => {
    mockApis([HOPE]);
    expect(await findMovie("호브", "2026-07-20")).toBeNull();
  });
});

describe("findMovie: 관람일 대조", () => {
  const OLD: FakeMovie = { code: "10", title: "리메이크", openDt: "20100101" };
  const NEW: FakeMovie = { code: "11", title: "리메이크", openDt: "20250601" };

  it("같은 제목이면 관람일에 볼 수 있었던 가장 최근 영화", async () => {
    mockApis([OLD, NEW]);
    expect((await findMovie("리메이크", "2015-03-01"))?.kobisCode).toBe("10");
    expect((await findMovie("리메이크", "2025-06-10"))?.kobisCode).toBe("11");
  });

  it("개봉 30일 전 시사회까지만 인정", async () => {
    mockApis([HOPE]);
    expect(await findMovie("호프", "2026-06-15")).not.toBeNull();
    expect(await findMovie("호프", "2026-06-14")).toBeNull();
  });

  it("개봉일이 없는 영화는 뺌", async () => {
    mockApis([{ ...HOPE, openDt: "" }]);
    expect(await findMovie("호프", "2026-07-20")).toBeNull();
  });
});

// null이면 "영화 없음"으로 검수에 넘어가고, throw면 "잠시 후 다시 시도"가 됨 -> 섞이면 안 됨
describe("findMovie: 검색 결과가 100편을 넘는 짧은 제목", () => {
  /** 검색어가 들어간 다른 영화들 (목록 앞쪽을 채워서 찾는 영화를 밀어냄) */
  const fillers = (count: number, openDt: string): FakeMovie[] =>
    Array.from({ length: count }, (_, i) => ({
      code: `f${openDt}-${i}`,
      title: `돈 이야기 ${i}`,
      openDt,
    }));
  const MONEY_1950: FakeMovie = { code: "50", title: "돈", openDt: "19500309" };
  const MONEY_2019: FakeMovie = { code: "19", title: "돈", openDt: "20190320" };

  it("100편 뒤에 있어도 찾음, 앞에 보이는 옛날 같은 제목을 잡지 않음", async () => {
    mockApis([MONEY_1950, ...fillers(150, ""), MONEY_2019]);
    expect((await findMovie("돈", "2019-03-23"))?.kobisCode).toBe("19");
    expect((await findMovie("돈(디지털)", "2019-03-23"))?.kobisCode).toBe("19");
  });

  it("관람일 무렵에 없으면 그 전에 개봉한 영화에서 찾음", async () => {
    mockApis([...fillers(150, ""), MONEY_1950, MONEY_2019]);
    expect((await findMovie("돈", "2024-03-23"))?.kobisCode).toBe("19");
  });

  it("해를 넘기는 시사회 (12월 관람, 1월 개봉)", async () => {
    mockApis([
      MONEY_1950,
      ...fillers(150, ""),
      { code: "27", title: "돈", openDt: "20270106" },
    ]);
    expect((await findMovie("돈", "2026-12-26"))?.kobisCode).toBe("27");
  });

  it("좁혀도 100편이 넘으면 다음 쪽까지 봄", async () => {
    mockApis([...fillers(230, "20190101"), MONEY_2019]);
    expect((await findMovie("돈", "2019-03-23"))?.kobisCode).toBe("19");
  });

  it("너무 많아 다 못 보면 옛날 영화로 넘어가지 않고 null", async () => {
    mockApis([MONEY_1950, ...fillers(501, "20190101"), MONEY_2019]);
    expect(await findMovie("돈", "2019-03-23")).toBeNull();
  });
});

describe("findMovie: 외부 서비스 장애는 '영화 없음'이 아님", () => {
  it.each([
    ["KOBIS 검색 500", { kobisList: () => json({}, 500) }],
    ["KOBIS 연결 끊김", { kobisList: () => Promise.reject(new TypeError()) }],
    ["KOBIS 호출 한도(200 + faultInfo)", { kobisList: () => json(FAULT) }],
    ["KOBIS 상세 500", { kobisInfo: () => json({}, 500) }],
    ["TMDB 검색 500", { tmdbSearch: () => json({}, 500) }],
  ])("%s -> throw", async (_, overrides) => {
    mockApis([HOPE], overrides);
    await expect(findMovie("호프", "2026-07-20")).rejects.toThrow();
  });

  it("캐시된 KOBIS 오류 응답은 캐시 없이 한 번 더 물어봄", async () => {
    let calls = 0;
    const fetchMock = mockApis([HOPE], {
      kobisList: () => {
        calls += 1;
        return calls === 1 ? json(FAULT) : kobisList([HOPE]);
      },
    });
    expect((await findMovie("호프", "2026-07-20"))?.kobisCode).toBe("1");
    expect(fetchMock.mock.calls[1]).toEqual([
      expect.stringContaining("searchMovieList"),
      expect.objectContaining({ cache: "no-store" }),
    ]);
  });

  it("TMDB에 없는 영화는 포스터 없이, 감독 · 출연은 KOBIS로", async () => {
    mockApis([HOPE], { tmdbSearch: () => json({ results: [] }) });
    expect(await findMovie("호프", "2026-07-20")).toMatchObject({
      tmdbId: null,
      poster: null,
      director: "KOBIS 감독",
      cast: ["KOBIS 배우"],
    });
  });

  it("감독 · 출연만 못 받으면 인증은 계속하고 KOBIS 값으로", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    mockApis([HOPE], { tmdbCredits: () => json({}, 500) });
    expect(await findMovie("호프", "2026-07-20")).toMatchObject({
      tmdbId: 77,
      director: "KOBIS 감독",
      cast: ["KOBIS 배우"],
    });
  });
});
