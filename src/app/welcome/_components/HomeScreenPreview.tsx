import Image from "next/image";
import BellIcon from "@/assets/icons/bell.svg";
import SearchIcon from "@/assets/icons/search.svg";
import MainBg from "@/assets/imgs/main-bg.png";
import { PhoneCardInfo } from "./HeroCardSync";
import PhoneBottomNav from "./PhoneBottomNav";

interface HomeScreenPreviewProps {
  /** 인사 아래 "지금까지 N장" */
  cardCount: number;
}

/**
 * 폰 목업 속 홈 화면 (375 × 815, 실제 모바일 크기로 그린 뒤 PhoneMockup이 줄여서 넣음).
 * 홈 첫 섹션((main)/_components/MyCardList) 모바일 모양 그대로 + 하단 바(BottomNav) 모양:
 * - 배경 main-bg · 인사 · 검색 · 알림 아이콘은 같은 그림 파일과 같은 클래스
 * - 카드 캐러셀 자리: 홈 TicketCarousel의 가운데 카드와 같은 크기 · 여백(300 × 420, 위아래 30, 정보까지 20)을 비워 둠.
 *   바깥 가로 캐러셀(HeroCardRail)이 이 자리(data-hero-card-slot)를 재서 가운데 카드를 정확히 겹쳐 놓음 → 하나의 카드로 보임.
 *   TicketCarousel · TicketCard를 그대로 넣지 않는 이유: 반응형 클래스가 브라우저 폭을 따라가서(md:w-90) 폰 속 크기가 모바일과 달라지고,
 *   바깥 카드와 다른 그림이 겹쳐 보임
 * - 카드 아래 영화 정보는 지금 가운데 카드의 영화 (PhoneCardInfo → 공통 TicketInfo)
 * - MyCardList를 그대로 쓰지 않는 이유: 홈 라우트 전용(_components)이고 제목이 h1이라 랜딩에 h1이 두 개가 됨
 * - 꾸밈이라 부모가 aria-hidden + inert (안의 버튼 · 카드는 눌리지 않음)
 */
const HomeScreenPreview = ({ cardCount }: HomeScreenPreviewProps) => {
  return (
    <div className="relative h-203.75 w-93.75 overflow-hidden bg-background-alternative">
      {/* 상태 표시줄 자리 (시간은 프레임 그림의 Dynamic Island 줄) */}
      <div className="flex h-14.5 items-end px-10.5 pb-1.5">
        <span className="text-body1 font-semibold text-static-white">9:41</span>
      </div>

      <section className="relative isolate overflow-hidden px-5">
        <Image
          src={MainBg}
          alt=""
          fill
          placeholder="blur"
          sizes="375px"
          className="-z-10 object-cover object-top"
        />
        <div className="mt-7.5 flex items-start justify-between">
          <div>
            <p className="text-heading2">안녕하세요!</p>
            <p className="text-body2 text-neutral-20">
              지금까지 {cardCount}장의 카드를 모았어요!
            </p>
          </div>
          <div className="flex items-center gap-4">
            <Image src={SearchIcon} alt="" />
            <Image src={BellIcon} alt="" />
          </div>
        </div>
        <div className="flex flex-col items-center gap-5 py-7.5">
          <div data-hero-card-slot className="aspect-5/7 w-75 rounded-[20px]" />
          <PhoneCardInfo />
        </div>
      </section>

      <PhoneBottomNav activeHref="/" />

      {/* 홈 인디케이터 */}
      <span className="absolute bottom-2 left-1/2 h-1.25 w-34 -translate-x-1/2 rounded-full bg-static-white/85" />
    </div>
  );
};

export default HomeScreenPreview;
