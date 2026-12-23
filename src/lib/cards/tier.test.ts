import { describe, expect, it } from "vitest";
import type { Chain } from "@/lib/ticket/normalize";
import { type CardTier, cardTier } from "./tier";

const tierOf = (chain: Chain | null, theater: string, screen: string | null) =>
  cardTier({ chain, theater, screen });

// 기대값은 product.md 카드 등급
describe("cardTier: 상영관별 등급", () => {
  it.each<[Chain, string, string, CardTier]>([
    ["cgv", "4DX관", "4DX", "bronze"],
    ["lotte", "수퍼 MX4D", "MX4D", "bronze"],
    ["megabox", "MEGA | MX4D", "MX4D", "bronze"],
    ["lotte", "SUPER 4D", "SUPER 4D", "bronze"],
    ["cgv", "SCREENX관", "SCREENX", "silver"],
    ["lotte", "수퍼LED", "LED", "silver"],
    ["megabox", "LED 3관", "LED", "silver"],
    ["megabox", "돌비 비전+애트모스", "DOLBY VISION", "silver"],
    ["cgv", "ULTRA 4DX", "ULTRA 4DX", "gold"],
    ["lotte", "SUPER PLEX", "SUPER PLEX", "gold"],
    ["lotte", "수퍼플렉스", "SUPER PLEX", "gold"],
    ["cgv", "IMAX관", "IMAX", "diamond"],
    ["cgv", "아이맥스관", "IMAX", "diamond"],
    ["megabox", "Dolby Cinema", "DOLBY CINEMA", "diamond"],
    ["megabox", "돌비 시네마", "DOLBY CINEMA", "diamond"],
  ])("%s %s -> %s · %s", (chain, screen, format, tier) => {
    expect(tierOf(chain, "강남", screen)).toEqual({ format, tier });
  });

  it.each<[Chain, string | null]>([
    ["cgv", null],
    ["cgv", "7관"],
    ["cgv", "5관 (리클라이너, Laser)"],
    ["cgv", "5관[CGV아트하우스]"],
    ["lotte", "샤롯데"],
    ["lotte", "광음시네마"],
    ["megabox", "르 리클라이너"],
    ["megabox", "부티크 101호"],
  ])("일반관 · 음향 · 좌석 특화관은 노테두리: %s %s", (chain, screen) => {
    expect(tierOf(chain, "강남", screen)).toEqual({
      format: "2D",
      tier: "standard",
    });
  });

  it("CGV의 Dolby는 음향관(Dolby Atmos)이라 노테두리", () => {
    for (const screen of ["Dolby관", "Dolby Atmos"]) {
      expect(tierOf("cgv", "강남", screen)).toEqual({
        format: "DOLBY ATMOS",
        tier: "standard",
      });
    }
  });
});

describe("cardTier: 레드는 체인 · 지점 · 포맷이 다 맞아야 함", () => {
  it.each<[Chain, string, string]>([
    ["cgv", "용산아이파크몰", "IMAX관"],
    ["lotte", "월드타워", "SUPER PLEX"],
  ])("%s %s %s -> red", (chain, theater, screen) => {
    expect(tierOf(chain, theater, screen).tier).toBe("red");
  });

  it.each<[string, Chain, string, string, CardTier]>([
    ["다른 지점", "cgv", "왕십리", "IMAX관", "diamond"],
    ["다른 지점", "lotte", "수원(수원역)", "SUPER PLEX", "gold"],
    ["다른 포맷", "cgv", "용산아이파크몰", "4DX관", "bronze"],
    ["일반관", "lotte", "월드타워", "16관", "standard"],
    ["다른 체인", "etc", "용산아이파크몰", "IMAX관", "diamond"],
  ])("%s: %s %s %s -> %s", (_, chain, theater, screen, tier) => {
    expect(tierOf(chain, theater, screen).tier).toBe(tier);
  });
});
