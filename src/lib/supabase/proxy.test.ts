import { NextRequest } from "next/server";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { getActionErrorMessage } from "@/lib/action-error";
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

const visit = (
  path: string,
  init?: { method?: string; browsing?: boolean; action?: boolean },
) =>
  updateSession(
    new NextRequest(`${ORIGIN}${path}`, {
      method: init?.method,
      headers: {
        ...(init?.browsing && { cookie: "chagok-browse=1" }),
        ...(init?.action && { "next-action": "id" }),
      },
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
    "/admin",
    "/admin/tickets/some-ticket",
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

  it("API는 401, 막힌 화면의 POST는 로그인으로", async () => {
    expect((await visit("/api/verify/recognize")).status).toBe(401);
    const post = await visit("/my/edit", { method: "POST" });
    expect(post.headers.get("location")).toBe(`${ORIGIN}/login`);
  });

  it("막힌 화면의 서버 액션은 로그인이 풀렸다고 알려 줌", async () => {
    const action = await visit("/my/edit", { method: "POST", action: true });
    expect(action.status).toBe(401);
    // Next는 정확히 이 값일 때만 본문을 에러 메시지로 넘겨줌
    expect(action.headers.get("content-type")).toBe("text/plain");
    const error = new Error(await action.text());
    expect(getActionErrorMessage(error)).toBe(
      "로그인이 풀렸어요. 다시 로그인해 주세요.",
    );
  });

  it("둘러보는 화면의 서버 액션은 그대로 실행됨", async () => {
    const action = await visit("/movies/123", { method: "POST", action: true });
    expect(isOpen(action)).toBe(true);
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
