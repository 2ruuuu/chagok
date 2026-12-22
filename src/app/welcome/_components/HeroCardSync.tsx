"use client";

import { createContext, type ReactNode, use, useState } from "react";
import type { Ticket } from "@/components/ticket-card/TicketCard";
import TicketInfo from "@/components/ticket-info/TicketInfo";

/** 카드 아래 영화 정보 (홈 캐러셀의 TicketInfo와 같은 값) */
export type HeroCardInfo = Pick<
  Ticket,
  "title" | "releasedAt" | "country" | "genres"
>;

type HeroCardSyncValue = {
  /** 가로 캐러셀에서 지금 폰 가운데에 가장 가까운 카드 (카드 목록 기준 번호) */
  centerIndex: number;
  setCenterIndex: (index: number) => void;
  infos: (HeroCardInfo | null)[];
};

const HeroCardSyncContext = createContext<HeroCardSyncValue | null>(null);

interface HeroCardSyncProps {
  /** 가로 캐러셀 카드 순서대로의 영화 정보 (모르면 null) */
  infos: (HeroCardInfo | null)[];
  /** 처음 가운데 카드 */
  initialIndex: number;
  children: ReactNode;
}

/**
 * 첫 화면 무대(폰 + 가로 캐러셀) 공유 상태: 폰 가운데에 온 카드 번호.
 * 캐러셀(HeroCardRail)이 가운데 카드가 바뀔 때만 알려주고, 폰 속 영화 정보(PhoneCardInfo)만 다시 그림
 */
const HeroCardSync = ({ infos, initialIndex, children }: HeroCardSyncProps) => {
  const [centerIndex, setCenterIndex] = useState(initialIndex);
  return (
    <HeroCardSyncContext value={{ centerIndex, setCenterIndex, infos }}>
      {children}
    </HeroCardSyncContext>
  );
};

/** 캐러셀 쪽: 가운데 카드가 바뀌면 알림 (Provider 밖이면 아무것도 안 함) */
export const useSetHeroCenter = () =>
  use(HeroCardSyncContext)?.setCenterIndex ?? null;

/** 폰 속 카드 자리 아래 영화 정보: 지금 가운데 카드의 영화 (홈과 같은 TicketInfo) */
export const PhoneCardInfo = () => {
  const sync = use(HeroCardSyncContext);
  const info = sync?.infos[sync.centerIndex];
  if (!info) return null;
  return <TicketInfo ticket={info} />;
};

export default HeroCardSync;
