import { type NextRequest, NextResponse } from "next/server";

/**
 * 출시 전 접근 막기: 랜딩 · 개인정보 처리방침만 열고, 나머지는 비밀 링크로 들어온 우리 팀만.
 * (배포해 두고 SEO를 준비하려고. 검색 로봇도 랜딩은 볼 수 있음, infra.md "출시 전 접근 막기")
 * - 배포 환경은 SITE_OPEN=true일 때만 열림 -> 설정을 빠뜨리면 닫힌 쪽
 * - 우리 팀: /team-access?key=<TEAM_ACCESS_KEY>를 한 번 열면 그 브라우저에 쿠키가 남음
 */

const TEAM_ACCESS_PATH = "/team-access";
const TEAM_COOKIE = "chagok-team";
const TEAM_COOKIE_MAX_AGE = 90 * 24 * 60 * 60;

const LANDING_PATH = "/welcome";
const VISITOR_PATHS = [LANDING_PATH, "/privacy"];

/** 로그인 · 가입까지 모두에게 열렸는지. 개발 서버는 항상 열림 */
export const isSiteOpen = () =>
  process.env.NODE_ENV !== "production" || process.env.SITE_OPEN === "true";

const isTeamKey = (value: string | null | undefined) =>
  Boolean(process.env.TEAM_ACCESS_KEY) && value === process.env.TEAM_ACCESS_KEY;

/** proxy.ts에서 로그인 검사보다 먼저 호출. 막거나 돌려보낼 응답, 그대로 통과면 null */
export const prelaunchGate = (request: NextRequest): NextResponse | null => {
  if (isSiteOpen()) return null;

  const { pathname, searchParams } = request.nextUrl;
  // cron은 자기 비밀 키(CRON_SECRET)로 따로 확인함
  if (pathname.startsWith("/api/cron/")) return null;

  const home = new URL("/", request.url);

  if (pathname === TEAM_ACCESS_PATH) {
    const key = searchParams.get("key");
    const response = NextResponse.redirect(home);
    if (key && isTeamKey(key)) {
      response.cookies.set(TEAM_COOKIE, key, {
        httpOnly: true,
        secure: request.nextUrl.protocol === "https:",
        sameSite: "lax",
        maxAge: TEAM_COOKIE_MAX_AGE,
        path: "/",
      });
    }
    return response;
  }

  if (isTeamKey(request.cookies.get(TEAM_COOKIE)?.value)) return null;

  // 서버 액션은 어느 주소로 보내도 실행될 수 있어서, 방문자는 보기(GET)만
  const isRead = request.method === "GET" || request.method === "HEAD";
  if (!isRead || pathname.startsWith("/api/")) {
    return NextResponse.json(
      { error: "아직 출시 준비 중이에요." },
      { status: 403 },
    );
  }

  // 검색에 랜딩이 / 주소로 잡히게 리다이렉트 말고 rewrite (seo.md)
  if (pathname === "/") {
    return NextResponse.rewrite(new URL(LANDING_PATH, request.url));
  }
  // 로그인 검사(세션 조회)도 필요 없어서 여기서 끝냄
  if (VISITOR_PATHS.includes(pathname)) return NextResponse.next();
  return NextResponse.redirect(home);
};
