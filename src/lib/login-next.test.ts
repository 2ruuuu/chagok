import { describe, expect, it } from "vitest";
import { loginHref, safeNextPath } from "./login-next";

describe("safeNextPath", () => {
  it.each([
    "/my",
    "/movies/123/reviews?sort=likes",
    "/collection?year=2026",
  ])("우리 사이트 안 주소 %s는 그대로", (path) => {
    expect(safeNextPath(path)).toBe(path);
  });

  it.each([
    undefined,
    null,
    ["/my", "/settings"],
    "",
    "my",
    "https://evil.com",
    "//evil.com",
    "/\\evil.com",
    "/\t/evil.com",
    "/.//evil.com",
    "javascript:alert(1)",
  ])("%j는 홈으로", (value) => {
    expect(safeNextPath(value)).toBe("/");
  });
});

describe("loginHref", () => {
  it("돌아갈 화면을 ?next=로 붙임", () => {
    expect(loginHref("/movies/1?sort=likes")).toBe(
      "/login?next=%2Fmovies%2F1%3Fsort%3Dlikes",
    );
    expect(loginHref("/my", "/login/email")).toBe("/login/email?next=%2Fmy");
  });

  it("홈 · 다른 사이트 주소면 로그인 화면만", () => {
    expect(loginHref("/")).toBe("/login");
    expect(loginHref("//evil.com")).toBe("/login");
  });
});
