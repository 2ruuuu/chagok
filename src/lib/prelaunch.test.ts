import { NextRequest } from "next/server";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { isSiteOpen, prelaunchGate } from "./prelaunch";

const KEY = "team-key";
const ORIGIN = "https://chagok.test";

const visit = (path: string, init?: { method?: string; cookie?: string }) =>
  prelaunchGate(
    new NextRequest(`${ORIGIN}${path}`, {
      method: init?.method,
      headers: init?.cookie ? { cookie: `chagok-team=${init.cookie}` } : {},
    }),
  );

beforeEach(() => {
  vi.stubEnv("NODE_ENV", "production");
  vi.stubEnv("SITE_OPEN", "");
  vi.stubEnv("TEAM_ACCESS_KEY", KEY);
});

describe("isSiteOpen", () => {
  it("배포 환경은 SITE_OPEN=true일 때만 열림", () => {
    expect(isSiteOpen()).toBe(false);
    vi.stubEnv("SITE_OPEN", "false");
    expect(isSiteOpen()).toBe(false);
    vi.stubEnv("SITE_OPEN", "true");
    expect(isSiteOpen()).toBe(true);
  });

  it("개발 서버는 항상 열림", () => {
    vi.stubEnv("NODE_ENV", "development");
    expect(isSiteOpen()).toBe(true);
  });
});

describe("prelaunchGate: 방문자", () => {
  it("/는 주소를 그대로 두고 랜딩을 보여줌", () => {
    expect(visit("/")?.headers.get("x-middleware-rewrite")).toBe(
      `${ORIGIN}/welcome`,
    );
  });

  it.each(["/welcome", "/privacy"])("%s는 열림", (path) => {
    expect(visit(path)?.headers.get("x-middleware-next")).toBe("1");
  });

  it.each([
    "/login",
    "/signup",
    "/collection",
    "/verify",
    "/auth/callback",
    "/card-demo",
    "/welcome2",
  ])("%s는 랜딩으로 보냄", (path) => {
    expect(visit(path)?.headers.get("location")).toBe(`${ORIGIN}/`);
  });

  it("API와 서버 액션(POST)은 거절", () => {
    expect(visit("/api/verify/recognize", { method: "POST" })?.status).toBe(
      403,
    );
    expect(visit("/api/cards/preview-image")?.status).toBe(403);
    expect(visit("/", { method: "POST" })?.status).toBe(403);
    expect(visit("/welcome", { method: "POST" })?.status).toBe(403);
  });

  it("cron은 통과 (자기 비밀 키로 확인함)", () => {
    expect(visit("/api/cron/rankings")).toBeNull();
  });
});

describe("prelaunchGate: 우리 팀", () => {
  it("맞는 링크로 열면 쿠키를 남기고, 그 뒤로 통과", () => {
    const response = visit(`/team-access?key=${KEY}`);
    expect(response?.headers.get("location")).toBe(`${ORIGIN}/`);
    const cookie = response?.cookies.get("chagok-team");
    expect(cookie).toMatchObject({ value: KEY, httpOnly: true, secure: true });

    expect(visit("/login", { cookie: KEY })).toBeNull();
    expect(visit("/", { cookie: KEY, method: "POST" })).toBeNull();
  });

  it("틀린 키는 쿠키가 안 생기고, 틀린 쿠키는 방문자로 봄", () => {
    const response = visit("/team-access?key=wrong");
    expect(response?.cookies.get("chagok-team")).toBeUndefined();
    expect(visit("/login", { cookie: "wrong" })?.status).toBe(307);
  });

  it("키를 설정하지 않았으면 빈 키로도 못 들어감", () => {
    vi.stubEnv("TEAM_ACCESS_KEY", "");
    expect(
      visit("/team-access?key=")?.cookies.get("chagok-team"),
    ).toBeUndefined();
    expect(visit("/login")?.status).toBe(307);
  });
});

it("출시하면 아무것도 막지 않음", () => {
  vi.stubEnv("SITE_OPEN", "true");
  expect(visit("/")).toBeNull();
  expect(visit("/login")).toBeNull();
});
