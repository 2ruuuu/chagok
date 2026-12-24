import { NextRequest } from "next/server";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { updateSession } from "./proxy";

const ORIGIN = "https://chagok.test";

/** 가짜 로그인 상태 (null이면 비로그인) */
const session = vi.hoisted(() => ({
  claims: null as { sub: string } | null,
}));

vi.mock("@supabase/ssr", () => ({
  createServerClient: () => ({
    auth: { getClaims: async () => ({ data: { claims: session.claims } }) },
    from: () => ({
      select: () => ({
        eq: () => ({
          maybeSingle: async () => ({
            data: { nickname: "차곡", terms_agreed_at: "2026-12-24" },
            error: null,
          }),
        }),
      }),
    }),
  }),
}));

const visit = (path: string, init?: { method?: string; browsing?: boolean }) =>
  updateSession(
    new NextRequest(`${ORIGIN}${path}`, {
      method: init?.method,
      headers: init?.browsing ? { cookie: "chagok-browse=1" } : {},
    }),
  );

const rewriteOf = (response: Response) =>
  response.headers.get("x-middleware-rewrite");
const isOpen = (response: Response) =>
  response.headers.get("x-middleware-next") === "1";

beforeEach(() => {
  vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "https://supabase.test");
  vi.stubEnv("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY", "key");
  session.claims = null;
});

describe("비로그인", () => {
  it("/는 처음엔 랜딩, 둘러보기를 시작했으면 홈", async () => {
    const first = await visit("/");
    expect(rewriteOf(first)).toBe(`${ORIGIN}/welcome`);
    expect(first.cookies.has("chagok-browse")).toBe(false);

    expect(isOpen(await visit("/", { browsing: true }))).toBe(true);
  });

  it("[먼저 둘러보기]는 쿠키를 남기고 /로", async () => {
    const response = await visit("/browse");
    expect(response.headers.get("location")).toBe(`${ORIGIN}/`);
    expect(response.cookies.get("chagok-browse")?.value).toBe("1");
  });

  it.each([
    "/movies/123",
    "/movies/123/reviews",
    "/movies/popular",
    "/movies/upcoming",
    "/search",
    "/collection/tiers",
  ])("%s는 열리고 둘러보기가 시작됨", async (path) => {
    const response = await visit(path);
    expect(isOpen(response)).toBe(true);
    expect(response.cookies.has("chagok-browse")).toBe(true);
  });

  it.each([
    "/login",
    "/signup",
    "/welcome",
    "/privacy",
  ])("%s는 열림", async (path) => {
    expect(isOpen(await visit(path))).toBe(true);
  });

  it.each([
    "/my",
    "/my/edit",
    "/collection",
    "/collection/some-card",
    "/verify",
    "/ranking",
    "/notifications",
    "/notices",
    "/settings",
    "/settings/contact",
    "/card-demo",
    "/movies2",
    "/new-screen",
  ])("%s는 로그인할지 물어보는 화면", async (path) => {
    expect(rewriteOf(await visit(path))).toBe(
      `${ORIGIN}/login-required?next=${encodeURIComponent(path)}`,
    );
  });

  it("가려던 화면의 ?까지 이어 줌", async () => {
    const url = new URL(rewriteOf(await visit("/collection?year=2026")) ?? "");
    expect(url.searchParams.get("next")).toBe("/collection?year=2026");
  });

  it("API는 401, 막힌 화면의 서버 액션(POST)은 로그인으로", async () => {
    expect((await visit("/api/verify/recognize")).status).toBe(401);
    const action = await visit("/my/edit", { method: "POST" });
    expect(action.headers.get("location")).toBe(`${ORIGIN}/login`);
  });
});

describe("로그인", () => {
  beforeEach(() => {
    session.claims = { sub: "user" };
  });

  it.each([
    "/",
    "/my",
    "/ranking",
    "/movies/123",
  ])("%s는 그대로", async (path) => {
    const response = await visit(path);
    expect(isOpen(response)).toBe(true);
    expect(response.cookies.has("chagok-browse")).toBe(false);
  });

  it.each(["/login", "/login-required"])("%s는 홈으로", async (path) => {
    expect((await visit(path)).headers.get("location")).toBe(`${ORIGIN}/`);
  });
});
