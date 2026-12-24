import { describe, expect, it } from "vitest";
import {
  CLOSED_THEATERS,
  THEATER_ALIASES,
  THEATERS,
} from "@/constants/theaters";
import { cardTier } from "@/lib/cards/tier";
import { AUTO_VERIFY_CHAINS, isAutoChain, normalizeTheater } from "./normalize";
import { findTheater, screenInTheater, theaterInScreen } from "./theaters";

const CHAINS = AUTO_VERIFY_CHAINS.filter(isAutoChain);

describe("findTheater", () => {
  it.each([
    ["cgv", "CGV 용산아이파크몰점", "용산아이파크몰"],
    ["cgv", "용산아이파크몰 CGV", "용산아이파크몰"],
    ["cgv", "cgv용산아이파크몰", "용산아이파크몰"],
    ["lotte", "롯데시네마 월드타워", "월드타워"],
    ["megabox", "메가박스 코엑스", "코엑스"],
    ["lotte", "롯데시네마 평촌관", "평촌(범계역)"],
    ["lotte", "부평", "부평"],
    ["cgv", "CGV 영등포", "영등포타임스퀘어"],
    ["megabox", "대구프리미엄만경관", "대구프리미엄만경관"],
  ] as const)("%s: %s -> %s", (chain, raw, expected) => {
    expect(findTheater(chain, raw)).toBe(expected);
  });

  it("괄호가 있는 지점은 괄호 앞 이름으로도 찾음", () => {
    expect(findTheater("lotte", "신대방")).toBe("신대방(구로디지털역)");
    expect(findTheater("lotte", "신대방(구로디지털역)")).toBe(
      "신대방(구로디지털역)",
    );
  });

  it.each([
    ["lotte", "홍대입구 2관(8층)", "홍대입구"],
    ["megabox", "코엑스 Dolby Cinema", "코엑스"],
    ["cgv", "용산아이파크몰 IMAX관", "용산아이파크몰"],
  ] as const)("지점 칸에 섞인 상영관 · 층은 뗌: %s %s", (chain, raw, expected) => {
    expect(findTheater(chain, raw)).toBe(expected);
  });

  it("예전 이름은 별칭으로 찾고, 다른 체인의 같은 이름과 안 섞임", () => {
    expect(findTheater("cgv", "용산")).toBe("용산아이파크몰");
    expect(findTheater("lotte", "용산")).toBe("용산");
  });

  it("문 닫은 지점도 찾음 (지난 티켓 인증)", () => {
    expect(findTheater("cgv", "광주터미널")).toBe("광주터미널");
    expect(findTheater("megabox", "신촌")).toBe("신촌");
  });

  it.each([
    ["오독", "cgv", "혁곡"],
    ["다른 체인 지점", "cgv", "월드타워"],
    ["상영관만 적힘", "cgv", "IMAX관"],
    ["빈 값", "cgv", ""],
  ] as const)("비슷한 이름으로 맞추지 않음: %s", (_, chain, raw) => {
    expect(findTheater(chain, raw)).toBeNull();
  });
});

describe("screenInTheater: 지점 칸에 섞인 상영관", () => {
  it.each([
    ["megabox", "코엑스 Dolby Cinema", "Dolby Cinema"],
    ["megabox", "코엑스(Dolby Cinema)", "Dolby Cinema"],
    ["cgv", "CGV 용산아이파크몰 IMAX관", "IMAX관"],
    ["lotte", "홍대입구 2관(8층)", "2관(8층)"],
  ] as const)("%s: %s -> %s", (chain, raw, expected) => {
    expect(screenInTheater(chain, raw)).toBe(expected);
  });

  it("지점만 적혀 있으면 null", () => {
    expect(screenInTheater("megabox", "메가박스 코엑스")).toBeNull();
    expect(screenInTheater("lotte", "신대방(구로디지털역)")).toBeNull();
  });

  it("꺼낸 이름으로 카드 등급이 맞게 나옴 (돌비 시네마가 노테두리로 나오던 문제)", () => {
    const tierOf = (chain: "cgv" | "megabox", raw: string) =>
      cardTier({
        chain,
        theater: findTheater(chain, raw),
        screen: screenInTheater(chain, raw),
      }).tier;
    expect(tierOf("megabox", "코엑스 Dolby Cinema")).toBe("diamond");
    expect(tierOf("cgv", "용산아이파크몰 IMAX관")).toBe("red");
  });
});

describe("theaterInScreen: 상영관 칸에 섞인 지점", () => {
  it.each([
    ["megabox", "코엑스 스크린B", "코엑스", "스크린B"],
    ["megabox", "메가박스 코엑스 컴포트 8관", "코엑스", "컴포트 8관"],
    ["cgv", "용산아이파크몰 IMAX관", "용산아이파크몰", "IMAX관"],
  ] as const)("%s: %s -> %s + %s", (chain, raw, theater, screen) => {
    expect(theaterInScreen(chain, raw)).toEqual({ theater, screen });
  });

  it.each([
    ["상영관만", "megabox", "Dolby Cinema [Laser]"],
    ["지점만", "megabox", "코엑스"],
    ["체인 이름만 붙음", "megabox", "메가박스 3관"],
    ["오독", "cgv", "혁곡 5관"],
  ] as const)("지점이 없으면 null: %s", (_, chain, raw) => {
    expect(theaterInScreen(chain, raw)).toBeNull();
  });
});

// 지점을 추가 · 수정하다 이름이 겹치면 그 지점 티켓이 말없이 전부 검수로 감
describe("지점 목록", () => {
  it.each(CHAINS)("%s: 모든 지점을 자기 이름으로 찾을 수 있음", (chain) => {
    const names = [...THEATERS[chain], ...CLOSED_THEATERS[chain]];
    const broken = names.filter(
      (name) =>
        findTheater(chain, name) !== name ||
        // 인식 API는 정규화한 이름을 넘김 (recognize/route.ts)
        findTheater(chain, normalizeTheater(name) ?? "") !== name,
    );
    expect(broken).toEqual([]);
  });

  it.each(CHAINS)("%s: 지점 이름을 상영관으로 착각하지 않음", (chain) => {
    const names = [...THEATERS[chain], ...CLOSED_THEATERS[chain]];
    expect(names.filter((name) => screenInTheater(chain, name))).toEqual([]);
  });

  it.each(CHAINS)("%s: 별칭은 목록에 있는 지점을 가리킴", (chain) => {
    const names = [...THEATERS[chain], ...CLOSED_THEATERS[chain]];
    for (const name of Object.values(THEATER_ALIASES[chain])) {
      expect(names).toContain(name);
    }
  });
});
