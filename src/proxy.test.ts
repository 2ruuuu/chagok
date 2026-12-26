import { unstable_doesMiddlewareMatch } from "next/experimental/testing/server";
import { describe, expect, it, vi } from "vitest";

// proxy.ts가 불러오는 Supabase 쪽은 matcher 검사에 필요 없음
vi.mock("@/lib/supabase/proxy", () => ({ updateSession: vi.fn() }));
vi.mock("@/lib/prelaunch", () => ({ prelaunchGate: vi.fn() }));

const { config } = await import("./proxy");

const runsProxy = (path: string) =>
  unstable_doesMiddlewareMatch({ config, url: `https://chagok.test${path}` });

describe("proxy matcher", () => {
  it("화면 · API · 서버 액션 주소는 proxy를 거침", () => {
    expect(runsProxy("/")).toBe(true);
    expect(runsProxy("/my")).toBe(true);
    expect(runsProxy("/api/cards/1/image")).toBe(true);
  });

  it("끝만 .png 등으로 맞춘 주소도 proxy를 거침 (출시 전 접근 막기를 지나치지 않게)", () => {
    expect(runsProxy("/movies/1.png")).toBe(true);
    expect(runsProxy("/settings.jpg")).toBe(true);
    expect(runsProxy("/x.svg")).toBe(true);
  });

  it("정적 파일 · public 파일 · 로봇용 파일은 건너뜀", () => {
    expect(runsProxy("/_next/static/chunks/a.js")).toBe(false);
    expect(runsProxy("/_next/image?url=x")).toBe(false);
    expect(runsProxy("/og.jpg")).toBe(false);
    expect(runsProxy("/icons/icon-192.png")).toBe(false);
    expect(runsProxy("/splash/splash-750x1334.png")).toBe(false);
    expect(runsProxy("/manifest.webmanifest")).toBe(false);
    expect(runsProxy("/robots.txt")).toBe(false);
    expect(runsProxy("/sitemap.xml")).toBe(false);
  });
});
